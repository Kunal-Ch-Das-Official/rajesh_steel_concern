/*
  Warnings:

  - You are about to alter the column `availableQtyKgs` on the `process_assign_stock` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.

*/
-- AlterTable
ALTER TABLE "process_assign_stock" ALTER COLUMN "availableQtyKgs" SET DEFAULT 0.00,
ALTER COLUMN "availableQtyKgs" SET DATA TYPE DECIMAL(10,2);
