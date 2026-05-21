"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const prisma_1 = __importDefault(require("../../prisma"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const convertDMYToISO_1 = __importDefault(require("../../helper/iso-string-converter/convertDMYToISO"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const client_1 = require("@prisma/client/runtime/client");
const addNewPurchaseRecordsCtrl = async (req, res) => {
    const { rawMaterialsData } = req.body;
    const { purchaseOrderId } = req.params;
    try {
        if (!purchaseOrderId) {
            return (0, badRequestRes_1.default)(res, "purchaseOrderId is required.");
        }
        if (!Array.isArray(rawMaterialsData) || rawMaterialsData.length === 0) {
            return (0, badRequestRes_1.default)(res, "rawMaterialsData must be a non-empty array.");
        }
        const materialIds = rawMaterialsData.map((i) => i.materialId);
        if (new Set(materialIds).size !== materialIds.length) {
            return (0, badRequestRes_1.default)(res, "Duplicate material IDs found.");
        }
        const rawMaterials = await prisma_1.default.raw_materials.findMany({
            where: { id: { in: materialIds } },
        });
        if (rawMaterials.length !== materialIds.length) {
            return (0, badRequestRes_1.default)(res, "Invalid raw material IDs.");
        }
        const purchaseOrder = await prisma_1.default.purchase_orders.findUnique({
            where: { id: purchaseOrderId },
            include: {
                rawMaterialPurchase: { select: { rawMaterialId: true } },
            },
        });
        if (!purchaseOrder) {
            return (0, notFoundRes_1.default)(res, "Purchase order not found.");
        }
        const alreadyAddedMaterialIds = new Set(purchaseOrder.rawMaterialPurchase.map((i) => i.rawMaterialId));
        for (const item of rawMaterialsData) {
            if (alreadyAddedMaterialIds.has(item.materialId)) {
                return (0, badRequestRes_1.default)(res, `Material already exists in PO: ${item.materialId}`);
            }
        }
        await prisma_1.default.$transaction(async (tx) => {
            for (const item of rawMaterialsData) {
                const material = rawMaterials.find((m) => m.id === item.materialId);
                if (!material.ratePerKg || !material.weightPerPcs) {
                    throw new Error(`Rate/weight missing for material ${material.id}`);
                }
                // ✅ VALIDATION: Only one allowed
                if ((item.quantity && item.weight) ||
                    (!item.quantity && !item.weight)) {
                    throw new Error(`Provide either quantity OR weight for material ${item.materialId}`);
                }
                // ✅ CALCULATIONS
                let quantityNos;
                let quantityKgs;
                if (item.quantity) {
                    quantityNos = item.quantity;
                    quantityKgs = Number(item.quantity) * Number(material.weightPerPcs);
                }
                else {
                    quantityKgs = item.weight;
                    quantityNos = Number(item.weight) / Number(material.weightPerPcs);
                }
                const totalCost = new client_1.Decimal(quantityKgs).mul(new client_1.Decimal(material.ratePerKg));
                const purchaseRecord = await tx.raw_goods_purchase.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        rawMaterialId: item.materialId,
                        quantity: quantityNos,
                        weight: new client_1.Decimal(quantityKgs),
                        totalCost,
                        dateOfPurchase: (0, convertDMYToISO_1.default)(item.purchaseDate),
                        purchaseOrderId,
                        sellerName: item.sellerName,
                    },
                });
                const stock = await tx.raw_material_stock.findUnique({
                    where: { rawMaterialId: item.materialId },
                });
                if (!stock) {
                    throw new Error(`Stock not found for material ${item.materialId}`);
                }
                await tx.raw_material_stock.update({
                    where: { id: stock.id },
                    data: {
                        availableQtyNos: { increment: quantityNos },
                        availableQtyKgs: {
                            increment: new client_1.Decimal(quantityKgs),
                        },
                    },
                });
                await tx.stock_movement_record.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        rawMaterialStockId: stock.id,
                        typeOfMovement: "NEW_PURCHASE",
                        rawPurchaseId: purchaseRecord.id,
                        movementQtyNos: quantityNos,
                        itemMovedTo: item.itemMovedTo,
                        itemMovedFrom: item.sellerName,
                    },
                });
            }
        });
        return (0, successRes_1.default)(res, "Purchase records added successfully.");
    }
    catch (error) {
        console.error("Error:", error);
        return (0, internalServerError_1.default)(res, error instanceof Error ? error.message : "Server error");
    }
};
exports.default = addNewPurchaseRecordsCtrl;
