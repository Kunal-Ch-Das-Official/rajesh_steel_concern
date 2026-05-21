"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const generateCostingSheet_1 = __importDefault(require("../../../pdf/generateCostingSheet"));
const cloudUploader_1 = __importDefault(require("../../../helper/asset-handler/cloudUploader"));
const cloudDestroyer_1 = __importDefault(require("../../../helper/asset-handler/cloudDestroyer"));
const NotificationService_1 = require("../../../notification-engine/NotificationService");
const sendPushToUsers_1 = require("../../../notification-engine/services/sendPushToUsers");
const addCostingSheetLedger_1 = require("../../../ledgers/controllers/costing-sheet-ledger/addCostingSheetLedger");
const addNewRawMateialsLedger_1 = require("../../../ledgers/controllers/raw-material-ledger/addNewRawMateialsLedger");
const isMaterialAlreadyExistHelper_1 = __importDefault(require("../../../ledgers/controllers/raw-material-ledger/isMaterialAlreadyExistHelper"));
const createCostingsCtrl = async (req, res) => {
    var _a;
    const { tenderDocId } = req.params;
    const userId = (_a = req.currentUser) === null || _a === void 0 ? void 0 : _a.id;
    let uploadedPublicId = null;
    try {
        /* ================= 1. INPUT & BASE VALIDATION ================= */
        const { makingCharges, salesPromotion, profitMargin, freightCharges, gstCharges, requiredRawItems, } = req.body;
        if (!userId)
            return (0, unprocessableRes_1.default)(res, "User authentication failed.");
        if (!tenderDocId)
            return (0, unprocessableRes_1.default)(res, "Invalid tender document ID.");
        if (!Array.isArray(makingCharges) ||
            !Array.isArray(freightCharges) ||
            !Array.isArray(requiredRawItems)) {
            return (0, unprocessableRes_1.default)(res, "Invalid costing input format.");
        }
        if (requiredRawItems.length === 0)
            return (0, unprocessableRes_1.default)(res, "At least one raw material required.");
        /* ================= 2. FETCH BASE DATA ================= */
        const [employee, tender] = await Promise.all([
            prisma_1.default.users_data.findUnique({ where: { id: userId } }),
            prisma_1.default.tender_documents.findUnique({
                where: { id: tenderDocId },
                include: { othersQuote: true },
            }),
        ]);
        if (!employee ||
            !employee.isActive ||
            !["EMPLOYEE", "DIRECTOR"].includes(employee.role)) {
            return (0, notFoundRes_1.default)(res, "User not authorized.");
        }
        if (!tender || tender.isRemoved) {
            return (0, notFoundRes_1.default)(res, "Tender document not found.");
        }
        /* ================= 3. GENERATE & UPLOAD PDF ================= */
        const costingInput = {
            tenderNo: tender.tenderNo,
            itemDescription: tender.itemName,
            requiredRawItems: requiredRawItems.map((rm) => ({
                ...rm,
                ratePerKg: String(rm.ratePerKg),
                weightPerPcs: String(rm.weightPerPcs),
                inwardCarriageCost: String(rm.inwardCarriageCharge),
            })),
            makingCharges,
            salesPromotion,
            profitMargin,
            freightCharges,
            gstCharges,
            lprDocs: tender.othersQuote,
        };
        const costingSheetFile = await (0, generateCostingSheet_1.default)(costingInput);
        if (!costingSheetFile)
            return (0, unprocessableRes_1.default)(res, "Failed to generate costing sheet.");
        const uploadResult = await (0, cloudUploader_1.default)(costingSheetFile, "tender-costing-sheets");
        if (!(uploadResult === null || uploadResult === void 0 ? void 0 : uploadResult.publicId))
            return (0, unprocessableRes_1.default)(res, "Cloud upload failed.");
        uploadedPublicId = uploadResult.publicId;
        /* ================= 4. DATABASE TRANSACTION ================= */
        const newCosting = await prisma_1.default.$transaction(async (tx) => {
            // A. Create main costing record
            const costing = await tx.tender_costing.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    costingFor: tender.itemName,
                    costingSheet: { ...uploadResult },
                    isRemoved: false,
                    isApproved: false,
                    tenderId: tender.id,
                    creatorId: employee.id,
                },
            });
            // B. Handle Raw Materials (Avoid Duplicates)
            const rawMaterialIds = [];
            const incomingIds = requiredRawItems
                .map((r) => r.id)
                .filter(Boolean);
            // Pre-fetch all existing materials to avoid nested queries
            const existingMaterials = incomingIds.length
                ? await tx.raw_materials.findMany({
                    where: { id: { in: incomingIds } },
                })
                : [];
            const existingMap = new Map(existingMaterials.map((m) => [m.id, m]));
            for (const rm of requiredRawItems) {
                const existing = rm.id ? existingMap.get(rm.id) : null;
                if (existing) {
                    // Case: Material exists - Use existing reference
                    rawMaterialIds.push(existing.id);
                }
                else {
                    // Case: New material - Create it
                    const created = await tx.raw_materials.create({
                        data: {
                            id: (0, uuid_1.v4)(),
                            itemName: rm.itemName,
                            ratePerKg: Number(rm.ratePerKg),
                            weightPerPcs: Number(rm.weightPerPcs),
                            inwardCarriageCharge: Number(rm.inwardCarriageCharge),
                        },
                    });
                    // Register in Ledger if it's truly new
                    const isExistOnLedger = await (0, isMaterialAlreadyExistHelper_1.default)(created.id);
                    if (!isExistOnLedger) {
                        await (0, addNewRawMateialsLedger_1.addNewRawMateialsLedger)({
                            id: created.id,
                            itemName: created.itemName,
                            ratePerKg: created.ratePerKg,
                            weightPerPcs: created.weightPerPcs,
                            inwardCharge: created.inwardCarriageCharge,
                        });
                    }
                    rawMaterialIds.push(created.id);
                }
            }
            // C. Store Costing Raw Data (Relationship)
            const costingRawData = await tx.tender_costing_raw_data.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    itemDescription: tender.itemName,
                    rawMaterials: {
                        connect: rawMaterialIds.map((id) => ({ id })),
                    },
                    makingCharges: JSON.parse(JSON.stringify(makingCharges)),
                    freightCharges: JSON.parse(JSON.stringify(freightCharges)),
                    salesPromotion: String(salesPromotion),
                    profitMargin: String(profitMargin),
                    gstCharges: String(gstCharges),
                    costingSheetRel: {
                        connect: { id: costing.id },
                    },
                },
                include: {
                    rawMaterials: true,
                },
            });
            // D. Update Costing Sheet Ledger
            await (0, addCostingSheetLedger_1.addCostingSheetLedger)({
                id: costingRawData.id,
                requiredRawItems: costingRawData.rawMaterials.map((item) => {
                    var _a;
                    return ({
                        id: item.id,
                        itemName: item.itemName,
                        ratePerKg: String(item.ratePerKg),
                        weightPerPcs: String(item.weightPerPcs),
                        inwardCarriageCost: String(item.inwardCarriageCharge),
                        createdAt: item.createdAt.toISOString(),
                        updatedAt: ((_a = item.updatedAt) === null || _a === void 0 ? void 0 : _a.toISOString()) || new Date().toISOString(),
                        isRemoved: item.isRemoved,
                    });
                }),
                itemDescription: costingRawData.itemDescription,
                makingCharges,
                salesPromotion: String(costingRawData.salesPromotion),
                profitMargin: String(costingRawData.profitMargin),
                freightCharges,
                gstCharges: String(costingRawData.gstCharges),
            });
            return costing;
        });
        /* ================= 5. NOTIFICATIONS ================= */
        const directors = await prisma_1.default.users_data.findMany({
            where: { role: "DIRECTOR", isActive: true },
            select: { id: true },
        });
        const directorIds = directors.map((d) => d.id);
        await Promise.all([
            NotificationService_1.NotificationService.send({
                title: "New Costing Sheet Created",
                message: `Item: ${newCosting.costingFor}`,
                type: "INFO",
                roles: ["DIRECTOR"],
                userIds: directorIds,
            }),
            (0, sendPushToUsers_1.sendPushToUsers)(directorIds, {
                title: "Rajesh Steel Concern",
                message: `New costing sheet created. ${newCosting.costingFor}`,
                url: "/manage-tender",
            }),
        ]);
        return (0, createdRes_1.default)(res, `Costing created successfully. Costing ID: ${newCosting.id}`);
    }
    catch (error) {
        console.error("Create Costing Error:", error);
        if (uploadedPublicId) {
            await (0, cloudDestroyer_1.default)(uploadedPublicId).catch(() => null);
        }
        return (0, internalServerError_1.default)(res, error.message || "Failed to create costing.");
    }
};
exports.default = createCostingsCtrl;
