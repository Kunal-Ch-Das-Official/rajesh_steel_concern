/*
  Warnings:

  - You are about to drop the column `productionRecordId` on the `process_assign_stock` table. All the data in the column will be lost.
  - You are about to drop the column `recordId` on the `production_process` table. All the data in the column will be lost.
  - You are about to drop the column `calculatedTimelineDate` on the `production_record` table. All the data in the column will be lost.
  - You are about to drop the column `endDate` on the `production_record` table. All the data in the column will be lost.
  - You are about to drop the column `plannedQuantity` on the `production_record` table. All the data in the column will be lost.
  - You are about to drop the column `quantityType` on the `production_record` table. All the data in the column will be lost.
  - You are about to drop the column `requiredTimeline` on the `production_record` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `production_record` table. All the data in the column will be lost.
  - You are about to drop the column `totalStages` on the `production_record` table. All the data in the column will be lost.
  - You are about to drop the column `productionRecordId` on the `production_record_remainder` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[consigneeWiseProductionId,rawMaterialId]` on the table `process_assign_stock` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[consigneeWiseProductionId]` on the table `production_record_remainder` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `consigneeWiseProductionId` to the `process_assign_stock` table without a default value. This is not possible if the table is not empty.
  - Added the required column `consigneeWiseProdId` to the `production_process` table without a default value. This is not possible if the table is not empty.
  - Added the required column `consigneeWiseProductionId` to the `production_record_remainder` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "process_assign_stock" DROP CONSTRAINT "process_assign_stock_productionRecordId_fkey";

-- DropForeignKey
ALTER TABLE "production_process" DROP CONSTRAINT "production_process_recordId_fkey";

-- DropForeignKey
ALTER TABLE "production_record_remainder" DROP CONSTRAINT "production_record_remainder_productionRecordId_fkey";

-- DropIndex
DROP INDEX "process_assign_stock_productionRecordId_rawMaterialId_key";

-- DropIndex
DROP INDEX "production_record_remainder_productionRecordId_idx";

-- DropIndex
DROP INDEX "production_record_remainder_productionRecordId_key";

-- AlterTable
ALTER TABLE "process_assign_stock" DROP COLUMN "productionRecordId",
ADD COLUMN     "consigneeWiseProductionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "production_process" DROP COLUMN "recordId",
ADD COLUMN     "consigneeWiseProdId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "production_record" DROP COLUMN "calculatedTimelineDate",
DROP COLUMN "endDate",
DROP COLUMN "plannedQuantity",
DROP COLUMN "quantityType",
DROP COLUMN "requiredTimeline",
DROP COLUMN "startDate",
DROP COLUMN "totalStages";

-- AlterTable
ALTER TABLE "production_record_remainder" DROP COLUMN "productionRecordId",
ADD COLUMN     "consigneeWiseProductionId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "consignee_wise_production" (
    "id" TEXT NOT NULL,
    "consigneeId" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "quantityType" "QuantityType" NOT NULL DEFAULT 'NOS',
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveryDate" TIMESTAMP(3) NOT NULL,
    "deliveryTimeline" INTEGER NOT NULL DEFAULT 0,
    "totalStages" INTEGER NOT NULL DEFAULT 0,
    "state" TEXT NOT NULL,
    "rate" DECIMAL(10,2) DEFAULT 0.00,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "productionRecordId" TEXT NOT NULL,

    CONSTRAINT "consignee_wise_production_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "process_assign_stock_consigneeWiseProductionId_rawMaterialI_key" ON "process_assign_stock"("consigneeWiseProductionId", "rawMaterialId");

-- CreateIndex
CREATE UNIQUE INDEX "production_record_remainder_consigneeWiseProductionId_key" ON "production_record_remainder"("consigneeWiseProductionId");

-- CreateIndex
CREATE INDEX "production_record_remainder_consigneeWiseProductionId_idx" ON "production_record_remainder"("consigneeWiseProductionId");

-- AddForeignKey
ALTER TABLE "consignee_wise_production" ADD CONSTRAINT "consignee_wise_production_productionRecordId_fkey" FOREIGN KEY ("productionRecordId") REFERENCES "production_record"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "process_assign_stock" ADD CONSTRAINT "process_assign_stock_consigneeWiseProductionId_fkey" FOREIGN KEY ("consigneeWiseProductionId") REFERENCES "consignee_wise_production"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_process" ADD CONSTRAINT "production_process_consigneeWiseProdId_fkey" FOREIGN KEY ("consigneeWiseProdId") REFERENCES "consignee_wise_production"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_record_remainder" ADD CONSTRAINT "production_record_remainder_consigneeWiseProductionId_fkey" FOREIGN KEY ("consigneeWiseProductionId") REFERENCES "consignee_wise_production"("id") ON DELETE CASCADE ON UPDATE CASCADE;
