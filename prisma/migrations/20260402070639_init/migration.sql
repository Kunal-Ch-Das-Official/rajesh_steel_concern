-- DropForeignKey
ALTER TABLE "process_assign_stock" DROP CONSTRAINT "process_assign_stock_productionRecordId_fkey";

-- DropForeignKey
ALTER TABLE "process_assign_stock" DROP CONSTRAINT "process_assign_stock_rawMaterialId_fkey";

-- DropForeignKey
ALTER TABLE "production_record" DROP CONSTRAINT "production_record_catalogueId_fkey";

-- DropForeignKey
ALTER TABLE "production_record" DROP CONSTRAINT "production_record_purchaseOrderId_fkey";

-- AddForeignKey
ALTER TABLE "process_assign_stock" ADD CONSTRAINT "process_assign_stock_productionRecordId_fkey" FOREIGN KEY ("productionRecordId") REFERENCES "production_record"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "process_assign_stock" ADD CONSTRAINT "process_assign_stock_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "raw_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_record" ADD CONSTRAINT "production_record_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_record" ADD CONSTRAINT "production_record_catalogueId_fkey" FOREIGN KEY ("catalogueId") REFERENCES "product_catalogue"("id") ON DELETE CASCADE ON UPDATE CASCADE;
