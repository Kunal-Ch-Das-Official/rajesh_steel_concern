/*
  Warnings:

  - You are about to alter the column `weightPerPcs` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - Made the column `ratePerKg` on table `raw_materials` required. This step will fail if there are existing NULL values in that column.
  - Made the column `inwardCarriageCharge` on table `raw_materials` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "raw_materials" ALTER COLUMN "ratePerKg" SET NOT NULL,
ALTER COLUMN "weightPerPcs" SET DEFAULT 0.00,
ALTER COLUMN "weightPerPcs" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "inwardCarriageCharge" SET NOT NULL;
