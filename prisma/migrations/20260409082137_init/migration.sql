/*
  Warnings:

  - A unique constraint covering the columns `[previousProcessId]` on the table `production_process` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "production_process" ADD COLUMN     "previousProcessId" TEXT,
ADD COLUMN     "sequenceOrder" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE UNIQUE INDEX "production_process_previousProcessId_key" ON "production_process"("previousProcessId");

-- AddForeignKey
ALTER TABLE "production_process" ADD CONSTRAINT "production_process_previousProcessId_fkey" FOREIGN KEY ("previousProcessId") REFERENCES "production_process"("id") ON DELETE SET NULL ON UPDATE CASCADE;
