"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const unauthorizedRes_1 = __importDefault(require("../../../utils/responses/client-error/unauthorizedRes"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const generateCostingSheet_1 = __importDefault(require("../../../pdf/generateCostingSheet"));
const cloudUploader_1 = __importDefault(require("../../../helper/asset-handler/cloudUploader"));
const cloudDestroyer_1 = __importDefault(require("../../../helper/asset-handler/cloudDestroyer"));
const NotificationService_1 = require("../../../notification-engine/NotificationService");
const sendPushToUsers_1 = require("../../../notification-engine/services/sendPushToUsers");
const removeCostingSheetLedger_1 = require("../../../ledgers/controllers/costing-sheet-ledger/removeCostingSheetLedger");
const addCostingSheetLedger_1 = require("../../../ledgers/controllers/costing-sheet-ledger/addCostingSheetLedger");
const addNewRawMateialsLedger_1 = require("../../../ledgers/controllers/raw-material-ledger/addNewRawMateialsLedger");
const client_1 = require("@prisma/client/runtime/client");
const isMaterialAlreadyExistHelper_1 = __importDefault(require("../../../ledgers/controllers/raw-material-ledger/isMaterialAlreadyExistHelper"));
const updateRejectedSheetCtrl = async (req, res) => {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const { costingId } = req.params;
    const { currentUser } = req;
    try {
        /* ================= AUTH ================= */
        if (!currentUser) {
            return (0, unauthorizedRes_1.default)(res, "User not authorized.");
        }
        if (!costingId) {
            return (0, unprocessableRes_1.default)(res, "Costing id is required.");
        }
        /* ================= FETCH DATA ================= */
        const costing = await prisma_1.default.tender_costing.findUnique({
            where: { id: costingId },
            include: {
                tenderDocs: {
                    include: {
                        othersQuote: true,
                    },
                },
                rawCostingData: {
                    include: { rawMaterials: true },
                },
            },
        });
        if (!costing || costing.rawCostingData.length === 0) {
            return (0, notFoundRes_1.default)(res, "Costing data not found.");
        }
        if (costing.isApproved === true) {
            return (0, unprocessableRes_1.default)(res, "Approved costing cannot be updated.");
        }
        const rawData = costing.rawCostingData[0];
        const body = req.body;
        /* ================= MERGE OLD + NEW ================= */
        const costingInput = {
            tenderNo: costing.tenderDocs.tenderNo,
            itemDescription: rawData.itemDescription,
            requiredRawItems: ((_a = body.requiredRawItems) !== null && _a !== void 0 ? _a : rawData.rawMaterials),
            makingCharges: ((_b = body.makingCharges) !== null && _b !== void 0 ? _b : rawData.makingCharges),
            salesPromotion: (_c = body.salesPromotion) !== null && _c !== void 0 ? _c : rawData.salesPromotion,
            profitMargin: (_d = body.profitMargin) !== null && _d !== void 0 ? _d : rawData.profitMargin,
            freightCharges: ((_e = body.freightCharges) !== null && _e !== void 0 ? _e : rawData.freightCharges),
            gstCharges: (_f = body.gstCharges) !== null && _f !== void 0 ? _f : rawData.gstCharges,
            lprDocs: costing.tenderDocs.othersQuote,
        };
        /* ================= PDF GENERATION ================= */
        const pdfBuffer = await (0, generateCostingSheet_1.default)(costingInput);
        if (!pdfBuffer) {
            return (0, unprocessableRes_1.default)(res, "PDF generation failed.");
        }
        const uploadResult = await (0, cloudUploader_1.default)(pdfBuffer, "tender-costing-sheets");
        if (!(uploadResult === null || uploadResult === void 0 ? void 0 : uploadResult.publicId)) {
            return (0, unprocessableRes_1.default)(res, "PDF upload failed.");
        }
        const oldPublicId = (_h = (_g = costing.costingSheet) === null || _g === void 0 ? void 0 : _g.publicId) !== null && _h !== void 0 ? _h : null;
        /* ================= TRANSACTION ================= */
        await prisma_1.default.$transaction(async (tx) => {
            /* 1️⃣ Update costing master */
            await tx.tender_costing.update({
                where: { id: costingId },
                data: {
                    costingSheet: uploadResult,
                    isApproved: null,
                    approvedBy: null,
                    amendment: true,
                    updatedAt: new Date(),
                },
            });
            /* 2️⃣ Remove old raw materials */
            if (rawData.rawMaterials.length > 0) {
                await tx.raw_materials.deleteMany({
                    where: {
                        id: {
                            in: rawData.rawMaterials.map((rm) => rm.id),
                        },
                    },
                });
            }
            /* 3️⃣ Create new raw materials */
            const createdRawMaterials = await Promise.all(costingInput.requiredRawItems.map(async (rm) => {
                const createdMaterial = await tx.raw_materials.create({
                    data: {
                        itemName: rm.itemName,
                        ratePerKg: Number(rm.ratePerKg),
                        weightPerPcs: Number(rm.weightPerPcs),
                        inwardCarriageCharge: Number(rm.inwardCarriageCharge),
                    },
                });
                const isExistOnLedger = await (0, isMaterialAlreadyExistHelper_1.default)(createdMaterial.id);
                if (isExistOnLedger === false) {
                    await (0, addNewRawMateialsLedger_1.addNewRawMateialsLedger)({
                        id: createdMaterial.id,
                        itemName: rm.itemName,
                        ratePerKg: new client_1.Decimal(rm.ratePerKg),
                        weightPerPcs: new client_1.Decimal(rm.weightPerPcs),
                        inwardCharge: new client_1.Decimal(rm.inwardCarriageCharge),
                    });
                }
                return createdMaterial;
            }));
            /* 4️⃣ Update costing raw data */
            const updatedRawData = await tx.tender_costing_raw_data.update({
                where: { id: rawData.id },
                data: {
                    rawMaterials: {
                        set: [],
                        connect: createdRawMaterials.map((rm) => ({
                            id: rm.id,
                        })),
                    },
                    makingCharges: costingInput.makingCharges,
                    freightCharges: costingInput.freightCharges,
                    salesPromotion: String(costingInput.salesPromotion),
                    profitMargin: String(costingInput.profitMargin),
                    gstCharges: String(costingInput.gstCharges),
                    updatedAt: new Date(),
                },
                include: {
                    rawMaterials: true,
                },
            });
            /* ================= LEDGER ================= */
            await (0, removeCostingSheetLedger_1.removeCostingSheetLedger)(updatedRawData.id);
            const ledgerData = {
                id: updatedRawData.id,
                requiredRawItems: updatedRawData.rawMaterials.map((item) => {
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
                itemDescription: updatedRawData.itemDescription,
                makingCharges: Array.isArray(updatedRawData.makingCharges)
                    ? updatedRawData.makingCharges
                    : [],
                salesPromotion: String(updatedRawData.salesPromotion),
                profitMargin: String(updatedRawData.profitMargin),
                freightCharges: Array.isArray(updatedRawData.freightCharges)
                    ? updatedRawData.freightCharges
                    : [],
                gstCharges: String(updatedRawData.gstCharges),
            };
            await (0, addCostingSheetLedger_1.addCostingSheetLedger)(ledgerData);
        });
        /* ================= CLEANUP OLD PDF ================= */
        if (oldPublicId) {
            try {
                await (0, cloudDestroyer_1.default)(oldPublicId);
            }
            catch {
                console.warn("Old PDF deletion failed");
            }
        }
        /* ================= NOTIFICATIONS ================= */
        const directors = await prisma_1.default.users_data.findMany({
            where: { role: "DIRECTOR", isActive: true },
            select: { id: true, role: true },
        });
        const directorIds = directors.map((d) => d.id);
        const directorRoles = directors.map((d) => d.role);
        await NotificationService_1.NotificationService.send({
            title: "The Rejected Costing Sheet Has Been Updated. Please Check.",
            message: `Item Description: ${rawData.itemDescription}`,
            type: "INFO",
            roles: directorRoles,
            userIds: directorIds,
        });
        await (0, sendPushToUsers_1.sendPushToUsers)(directorIds, {
            title: "Rajesh Steel Concern",
            message: `Rejected costing sheet has been amended. ${rawData.itemDescription}`,
            url: "/approve-costing",
        });
        return (0, successRes_1.default)(res, "Costing updated successfully.");
    }
    catch (error) {
        console.error("Update Costing Error:", error);
        return (0, internalServerError_1.default)(res, error.message || "Failed to update costing.");
    }
};
exports.default = updateRejectedSheetCtrl;
