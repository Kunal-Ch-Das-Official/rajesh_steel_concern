-- DropForeignKey
ALTER TABLE "raw_goods_purchase" DROP CONSTRAINT "raw_goods_purchase_processAssignStockId_fkey";

-- DropForeignKey
ALTER TABLE "raw_goods_purchase" DROP CONSTRAINT "raw_goods_purchase_purchaseOrderId_fkey";

-- DropForeignKey
ALTER TABLE "raw_goods_purchase" DROP CONSTRAINT "raw_goods_purchase_rawMaterialId_fkey";

-- AddForeignKey
ALTER TABLE "raw_goods_purchase" ADD CONSTRAINT "raw_goods_purchase_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "raw_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raw_goods_purchase" ADD CONSTRAINT "raw_goods_purchase_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raw_goods_purchase" ADD CONSTRAINT "raw_goods_purchase_processAssignStockId_fkey" FOREIGN KEY ("processAssignStockId") REFERENCES "process_assign_stock"("id") ON DELETE CASCADE ON UPDATE CASCADE;
