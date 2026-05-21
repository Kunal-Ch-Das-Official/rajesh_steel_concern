/*
  Warnings:

  - Made the column `inwardCarriageCharge` on table `raw_materials` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "raw_materials" ALTER COLUMN "inwardCarriageCharge" SET NOT NULL;
