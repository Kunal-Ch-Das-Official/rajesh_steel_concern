/*
  Warnings:

  - Made the column `sentId` on table `vendor_receipt` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "vendor_receipt" DROP CONSTRAINT "vendor_receipt_sentId_fkey";

-- AlterTable
ALTER TABLE "vendor_receipt" ALTER COLUMN "sentId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "vendor_receipt" ADD CONSTRAINT "vendor_receipt_sentId_fkey" FOREIGN KEY ("sentId") REFERENCES "vendor_sent_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
