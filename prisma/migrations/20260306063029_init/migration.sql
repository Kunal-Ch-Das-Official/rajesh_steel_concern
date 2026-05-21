/*
  Warnings:

  - Made the column `updatedAt` on table `production_record` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "production_record" ALTER COLUMN "updatedAt" SET NOT NULL;

-- CreateTable
CREATE TABLE "production_record_remainder" (
    "id" TEXT NOT NULL,
    "productionRecordId" TEXT NOT NULL,
    "remainingQty" INTEGER NOT NULL DEFAULT 0,
    "requiredTimeline" INTEGER NOT NULL DEFAULT 0,
    "remainingStagesQty" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "production_record_remainder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "production_record_remainder_productionRecordId_key" ON "production_record_remainder"("productionRecordId");

-- CreateIndex
CREATE INDEX "production_record_remainder_productionRecordId_idx" ON "production_record_remainder"("productionRecordId");

-- CreateIndex
CREATE INDEX "production_record_purchaseOrderId_idx" ON "production_record"("purchaseOrderId");

-- AddForeignKey
ALTER TABLE "production_record_remainder" ADD CONSTRAINT "production_record_remainder_productionRecordId_fkey" FOREIGN KEY ("productionRecordId") REFERENCES "production_record"("id") ON DELETE CASCADE ON UPDATE CASCADE;
