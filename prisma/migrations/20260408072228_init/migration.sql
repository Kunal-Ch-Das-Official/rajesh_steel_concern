/*
  Warnings:

  - You are about to drop the column `stepNo` on the `production_process` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "production_raw_consumption" DROP CONSTRAINT "production_raw_consumption_processAssignStockId_fkey";

-- DropForeignKey
ALTER TABLE "production_raw_consumption" DROP CONSTRAINT "production_raw_consumption_productionProcessId_fkey";

-- DropForeignKey
ALTER TABLE "production_raw_consumption" DROP CONSTRAINT "production_raw_consumption_rawMaterialId_fkey";

-- AlterTable
ALTER TABLE "production_process" DROP COLUMN "stepNo";

-- AddForeignKey
ALTER TABLE "production_raw_consumption" ADD CONSTRAINT "production_raw_consumption_productionProcessId_fkey" FOREIGN KEY ("productionProcessId") REFERENCES "production_process"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_raw_consumption" ADD CONSTRAINT "production_raw_consumption_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "raw_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_raw_consumption" ADD CONSTRAINT "production_raw_consumption_processAssignStockId_fkey" FOREIGN KEY ("processAssignStockId") REFERENCES "process_assign_stock"("id") ON DELETE CASCADE ON UPDATE CASCADE;
