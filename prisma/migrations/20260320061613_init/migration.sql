/*
  Warnings:

  - You are about to drop the column `inspectionDocuments` on the `inspection_process` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "inspection_process" DROP COLUMN "inspectionDocuments";

-- CreateTable
CREATE TABLE "inspection_documents" (
    "id" TEXT NOT NULL,
    "documentName" TEXT NOT NULL,
    "accessUrl" TEXT,
    "publicId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "inspectionProcessId" TEXT NOT NULL,

    CONSTRAINT "inspection_documents_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "inspection_documents" ADD CONSTRAINT "inspection_documents_inspectionProcessId_fkey" FOREIGN KEY ("inspectionProcessId") REFERENCES "inspection_process"("id") ON DELETE CASCADE ON UPDATE CASCADE;
