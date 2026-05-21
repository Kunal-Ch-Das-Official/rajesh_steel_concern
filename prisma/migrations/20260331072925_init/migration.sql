/*
  Warnings:

  - You are about to alter the column `availableQtyKgs` on the `raw_material_stock` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.

*/
-- AlterTable
ALTER TABLE "raw_material_stock" ALTER COLUMN "availableQtyKgs" SET DEFAULT 0.00,
ALTER COLUMN "availableQtyKgs" SET DATA TYPE DECIMAL(10,2);
