/*
  Warnings:

  - You are about to alter the column `ratePerKg` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `weightPerPcs` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `inwardCarriageCharge` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.

*/
-- AlterTable
ALTER TABLE "raw_materials" ALTER COLUMN "ratePerKg" SET DATA TYPE INTEGER,
ALTER COLUMN "weightPerPcs" SET DATA TYPE INTEGER,
ALTER COLUMN "inwardCarriageCharge" SET DATA TYPE INTEGER;
