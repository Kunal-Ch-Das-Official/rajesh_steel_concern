"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const prisma_1 = __importDefault(require("../../prisma"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const createdRes_1 = __importDefault(require("../../utils/responses/success-res/createdRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const client_1 = require("@prisma/client/runtime/client");
const purchaseSingleRawGoodsRecordCtrl = async (req, res) => {
    const { purchaseOrderId, quantity, quantityWeight, // ✅ NEW FIELD
    materialId, purchaseDate, itemMovedTo, sellerName, } = req.body;
    try {
        /* ------------------------- BASIC VALIDATION ------------------------- */
        if (!purchaseOrderId ||
            !materialId ||
            !purchaseDate ||
            !itemMovedTo ||
            !sellerName) {
            return (0, badRequestRes_1.default)(res, "All fields are required.");
        }
        // ✅ VALIDATE: only one allowed
        if (!quantity && !quantityWeight) {
            return (0, badRequestRes_1.default)(res, "Provide either quantity OR weight (only one is allowed).");
        }
        if (quantity && (!Number.isInteger(quantity) || quantity <= 0)) {
            return (0, badRequestRes_1.default)(res, "Quantity must be a positive integer.");
        }
        if (quantityWeight && Number(quantityWeight) <= 0) {
            return (0, badRequestRes_1.default)(res, "Weight must be a positive number.");
        }
        /* ------------------------- CHECK PO ------------------------- */
        const purchaseOrder = await prisma_1.default.purchase_orders.findUnique({
            where: { id: purchaseOrderId },
        });
        if (!purchaseOrder) {
            return (0, notFoundRes_1.default)(res, "Purchase order not found.");
        }
        /* ------------------------- CHECK MATERIAL ------------------------- */
        const material = await prisma_1.default.raw_materials.findUnique({
            where: { id: materialId },
            include: { stock: true },
        });
        if (!material) {
            return (0, notFoundRes_1.default)(res, "Raw material not found.");
        }
        if (material.ratePerKg == null || material.weightPerPcs == null) {
            return (0, badRequestRes_1.default)(res, "Raw material rate or weight is not configured.");
        }
        /* ------------------------- CALCULATIONS ------------------------- */
        let quantityNos;
        let quantityKgs;
        if (quantity) {
            quantityNos = quantity;
            quantityKgs = Number(quantity) * Number(material.weightPerPcs);
        }
        else {
            quantityKgs = quantityWeight;
            quantityNos = Number(quantityWeight) / Number(material.weightPerPcs);
            // Optional rounding (recommended)
            quantityNos = Math.round(quantityNos);
        }
        const totalCost = new client_1.Decimal(quantityKgs).mul(new client_1.Decimal(material.ratePerKg));
        /* ------------------------- TRANSACTION ------------------------- */
        await prisma_1.default.$transaction(async (tx) => {
            let stock = material.stock;
            if (!stock) {
                stock = await tx.raw_material_stock.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        rawMaterialId: material.id,
                        availableQtyNos: 0,
                        availableQtyKgs: 0,
                    },
                });
            }
            const purchaseRecord = await tx.raw_goods_purchase.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    purchaseOrderId,
                    rawMaterialId: material.id,
                    quantity: quantityNos,
                    weight: new client_1.Decimal(quantityKgs),
                    dateOfPurchase: new Date(purchaseDate),
                    totalCost,
                    sellerName,
                },
            });
            await tx.stock_movement_record.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    rawMaterialStockId: stock.id,
                    typeOfMovement: "NEW_PURCHASE",
                    rawPurchaseId: purchaseRecord.id,
                    movementQtyNos: quantityNos,
                    itemMovedTo,
                    itemMovedFrom: sellerName,
                },
            });
            await tx.raw_material_stock.update({
                where: { id: stock.id },
                data: {
                    availableQtyNos: {
                        increment: quantityNos,
                    },
                    availableQtyKgs: {
                        increment: new client_1.Decimal(quantityKgs),
                    },
                },
            });
        });
        return (0, createdRes_1.default)(res, "Raw material purchased successfully (quantity/weight handled correctly).");
    }
    catch (error) {
        console.error("purchaseSingleRawGoodsRecordCtrl error:", error);
        return (0, internalServerError_1.default)(res, error instanceof Error ? error.message : "Server error");
    }
};
exports.default = purchaseSingleRawGoodsRecordCtrl;
