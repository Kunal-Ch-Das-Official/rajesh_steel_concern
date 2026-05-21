-- DropForeignKey
ALTER TABLE "stock_movement_record" DROP CONSTRAINT "stock_movement_record_productionProcessId_fkey";

-- DropForeignKey
ALTER TABLE "stock_movement_record" DROP CONSTRAINT "stock_movement_record_rawMaterialStockId_fkey";

-- DropForeignKey
ALTER TABLE "stock_movement_record" DROP CONSTRAINT "stock_movement_record_rawPurchaseId_fkey";

-- AddForeignKey
ALTER TABLE "stock_movement_record" ADD CONSTRAINT "stock_movement_record_rawMaterialStockId_fkey" FOREIGN KEY ("rawMaterialStockId") REFERENCES "raw_material_stock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movement_record" ADD CONSTRAINT "stock_movement_record_rawPurchaseId_fkey" FOREIGN KEY ("rawPurchaseId") REFERENCES "raw_goods_purchase"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movement_record" ADD CONSTRAINT "stock_movement_record_productionProcessId_fkey" FOREIGN KEY ("productionProcessId") REFERENCES "production_process"("id") ON DELETE CASCADE ON UPDATE CASCADE;
