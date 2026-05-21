"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const client_1 = require("@prisma/client/runtime/client");
const processWiseStockAllocationCtrl = async (req, res) => {
    const { consigneeWiseProductionId, rawPurchaseId, } = req.params;
    const { allocatedQty } = req.body;
    if (!allocatedQty || allocatedQty <= 0) {
        return res.status(400).json({ message: "Invalid allocation quantity." });
    }
    try {
        const result = await prisma_1.default.$transaction(async (tx) => {
            // 1. Fetch and Lock the global purchase data for safety
            const rawPurchase = await tx.raw_goods_purchase.findUnique({
                where: { id: rawPurchaseId },
                include: { rawMaterial: true },
            });
            if (!rawPurchase) {
                throw new Error("Global purchase record not found.");
            }
            // 2. Check if enough stock exists in global purchase
            if (rawPurchase.quantity < allocatedQty) {
                throw new Error(`Insufficient stock. Available: ${rawPurchase.quantity}`);
            }
            // 3. Calculate weights using Decimal for precision
            const weightPerPcs = new client_1.Decimal(rawPurchase.rawMaterial.weightPerPcs);
            const allocatedWeightKgs = new client_1.Decimal(allocatedQty).mul(weightPerPcs);
            // 4. Update (Decrement) the Global Purchase stock
            await tx.raw_goods_purchase.update({
                where: { id: rawPurchaseId },
                data: {
                    quantity: { decrement: allocatedQty },
                    // Note: totalCost remains same as it's a historical record,
                    // or you can adjust it proportionally if needed.
                },
            });
            // 5. Upsert the Site Stock (Process Assign Stock)
            // If this material already exists for this site, increment it; otherwise, create it.
            const siteStock = await tx.process_assign_stock.upsert({
                where: {
                    // Assuming you have a unique constraint on these two fields
                    consigneeWiseProductionId_rawMaterialId: {
                        consigneeWiseProductionId: consigneeWiseProductionId,
                        rawMaterialId: rawPurchase.rawMaterialId,
                    },
                },
                update: {
                    availableQtyNos: { increment: allocatedQty },
                    availableQtyKgs: { increment: allocatedWeightKgs },
                },
                create: {
                    consigneeWiseProductionId: consigneeWiseProductionId,
                    rawMaterialId: rawPurchase.rawMaterialId,
                    availableQtyNos: allocatedQty,
                    availableQtyKgs: allocatedWeightKgs,
                },
            });
            return siteStock;
        });
        res.status(200).json({
            message: `Successfully allocated ${allocatedQty} units to site stock.`,
            data: result,
        });
    }
    catch (error) {
        console.error("Allocation Error:", error.message);
        res.status(500).json({ message: error.message || "Internal Server Error" });
    }
};
exports.default = processWiseStockAllocationCtrl;
