-- DropForeignKey
ALTER TABLE "raw_material_stock" DROP CONSTRAINT "raw_material_stock_rawMaterialId_fkey";

-- AddForeignKey
ALTER TABLE "raw_material_stock" ADD CONSTRAINT "raw_material_stock_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "raw_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;
