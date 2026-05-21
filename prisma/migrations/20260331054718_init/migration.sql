/*
  Warnings:

  - You are about to alter the column `ratePerKg` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `weightPerPcs` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `inwardCarriageCharge` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.

*/
-- AlterTable
ALTER TABLE "raw_materials" ALTER COLUMN "ratePerKg" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "weightPerPcs" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "inwardCarriageCharge" SET DATA TYPE DECIMAL(10,2);
