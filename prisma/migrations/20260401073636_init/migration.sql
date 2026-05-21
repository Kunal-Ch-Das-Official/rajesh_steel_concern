/*
  Warnings:

  - A unique constraint covering the columns `[tenderNo]` on the table `tender_documents` will be added. If there are existing duplicate values, this will fail.
  - Made the column `tenderNo` on table `tender_documents` required. This step will fail if there are existing NULL values in that column.
  - Made the column `tenderDate` on table `tender_documents` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "tender_documents" ALTER COLUMN "tenderNo" SET NOT NULL,
ALTER COLUMN "tenderDate" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "tender_documents_tenderNo_key" ON "tender_documents"("tenderNo");
