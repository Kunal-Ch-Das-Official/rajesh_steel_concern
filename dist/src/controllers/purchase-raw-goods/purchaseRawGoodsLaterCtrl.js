"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const client_1 = require("@prisma/client/runtime/client");
const prisma_1 = __importDefault(require("../../prisma"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const createdRes_1 = __importDefault(require("../../utils/responses/success-res/createdRes"));
const purchaseRawGoodsLaterCtrl = async (req, res) => {
    try {
        const { purchaseOrderId, consigneeWiseProductionRecordId, quantity, quantityWeight, materialId, purchaseDate, itemMovedTo, sellerName, } = req.body;
        // ✅ REQUIRED FIELD VALIDATION
        if (!purchaseOrderId ||
            !materialId ||
            !purchaseDate ||
            !itemMovedTo ||
            !sellerName ||
            !consigneeWiseProductionRecordId) {
            return (0, badRequestRes_1.default)(res, "All fields are required.");
        }
        // ✅ LOGIC VALIDATION: ENSURE AT LEAST ONE UNIT HAS A VALUE > 0
        if ((!quantity || quantity <= 0) &&
            (!quantityWeight || quantityWeight <= 0)) {
            return (0, badRequestRes_1.default)(res, "Provide a valid quantity (Nos) or weight (Kgs). Both cannot be zero.");
        }
        // ✅ FETCH MATERIAL
        const material = await prisma_1.default.raw_materials.findUnique({
            where: { id: materialId },
            include: { stock: true },
        });
        if (!material) {
            return (0, notFoundRes_1.default)(res, "Raw material not found.");
        }
        if (!material.ratePerKg || !material.weightPerPcs) {
            return (0, badRequestRes_1.default)(res, "Raw material ratePerKg or weightPerPcs is not configured.");
        }
        const weightPerPcs = new client_1.Decimal(material.weightPerPcs);
        const ratePerKg = new client_1.Decimal(material.ratePerKg);
        let finalQtyNos;
        let finalQtyKgs;
        /* ------------------------- UNIT CALCULATION LOGIC ------------------------- */
        // CASE 1: Both provided - check for physical mismatch based on material config
        if (quantity > 0 && quantityWeight > 0) {
            const expectedKgs = new client_1.Decimal(quantity).mul(weightPerPcs);
            const providedKgs = new client_1.Decimal(quantityWeight);
            const diff = expectedKgs.sub(providedKgs).abs();
            if (diff.greaterThan(0.01)) {
                // 10 gram tolerance
                return (0, badRequestRes_1.default)(res, `Mismatch: ${quantity} nos should be approx ${expectedKgs.toFixed(3)} kg.`);
            }
            finalQtyNos = quantity;
            finalQtyKgs = providedKgs;
        }
        // CASE 2: Only Nos provided (quantityWeight is 0 or null)
        else if (quantity > 0) {
            finalQtyNos = quantity;
            finalQtyKgs = new client_1.Decimal(quantity).mul(weightPerPcs);
        }
        // CASE 3: Only Kgs provided (quantity is 0 or null)
        else {
            finalQtyKgs = new client_1.Decimal(quantityWeight);
            // Derive Nos from weight: floor to avoid fractional items in stock
            finalQtyNos = finalQtyKgs
                .div(weightPerPcs)
                .toDecimalPlaces(0, client_1.Decimal.ROUND_FLOOR)
                .toNumber();
        }
        // ✅ CALCULATE TOTAL COST
        const totalCost = finalQtyKgs.mul(ratePerKg);
        /* ------------------------- DATABASE TRANSACTION ------------------------- */
        await prisma_1.default.$transaction(async (tx) => {
            // 1. ENSURE BASE STOCK RECORD EXISTS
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
            // 2. CREATE THE CORE PURCHASE RECORD
            const purchaseRecord = await tx.raw_goods_purchase.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    purchaseOrderId,
                    rawMaterialId: material.id,
                    quantity: finalQtyNos,
                    weight: finalQtyKgs,
                    dateOfPurchase: new Date(purchaseDate),
                    totalCost,
                    sellerName,
                },
            });
            // 3. LOG THE MOVEMENT RECORD
            await tx.stock_movement_record.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    rawMaterialStockId: stock.id,
                    typeOfMovement: "NEW_PURCHASE",
                    rawPurchaseId: purchaseRecord.id,
                    movementQtyNos: finalQtyNos,
                    itemMovedTo, // e.g., "Jangalpur"
                    itemMovedFrom: sellerName,
                },
            });
            // 4. UPDATE GLOBAL RAW MATERIAL STOCK
            await tx.raw_material_stock.update({
                where: { id: stock.id },
                data: {
                    availableQtyNos: { increment: finalQtyNos },
                    availableQtyKgs: { increment: finalQtyKgs },
                },
            });
            // 5. ASSIGN STOCK TO SPECIFIC CONSIGNEE PRODUCTION RECORD
            // This links the purchase specifically to the target consignee
            await tx.process_assign_stock.create({
                data: {
                    consigneeWiseProductionId: consigneeWiseProductionRecordId,
                    rawMaterialId: materialId,
                    availableQtyNos: finalQtyNos,
                    availableQtyKgs: finalQtyKgs,
                },
            });
        });
        return (0, createdRes_1.default)(res, `Successfully purchased and assigned ${finalQtyNos} Nos (${finalQtyKgs.toFixed(2)} Kgs) to ${itemMovedTo}.`);
    }
    catch (error) {
        console.error("purchaseRawGoodsLaterCtrl Error:", error);
        return (0, badRequestRes_1.default)(res, "Transaction failed. Please verify your inputs.");
    }
};
exports.default = purchaseRawGoodsLaterCtrl;
