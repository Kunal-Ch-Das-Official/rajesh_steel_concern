/*
  Warnings:

  - You are about to drop the column `position` on the `others_tender_quotation` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "others_tender_quotation" DROP COLUMN "position";

-- DropEnum
DROP TYPE "Position";
