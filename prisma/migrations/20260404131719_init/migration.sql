/*
  Warnings:

  - You are about to drop the `production_record_remainder` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "production_record_remainder" DROP CONSTRAINT "production_record_remainder_consigneeWiseProductionId_fkey";

-- DropTable
DROP TABLE "production_record_remainder";

-- CreateTable
CREATE TABLE "consignee_wise_production_remainder" (
    "id" TEXT NOT NULL,
    "consigneeWiseProdId" TEXT NOT NULL,
    "remainingQtyNos" INTEGER NOT NULL DEFAULT 0,
    "remainingQtyKgs" DECIMAL(10,2) DEFAULT 0.00,
    "remainingQtyType" "QuantityType" NOT NULL DEFAULT 'NOS',
    "remainingTimeline" INTEGER NOT NULL DEFAULT 0,
    "remainingStageQty" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "consignee_wise_production_remainder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "consignee_wise_production_remainder_consigneeWiseProdId_key" ON "consignee_wise_production_remainder"("consigneeWiseProdId");

-- CreateIndex
CREATE INDEX "consignee_wise_production_remainder_consigneeWiseProdId_idx" ON "consignee_wise_production_remainder"("consigneeWiseProdId");

-- AddForeignKey
ALTER TABLE "consignee_wise_production_remainder" ADD CONSTRAINT "consignee_wise_production_remainder_consigneeWiseProdId_fkey" FOREIGN KEY ("consigneeWiseProdId") REFERENCES "consignee_wise_production"("id") ON DELETE CASCADE ON UPDATE CASCADE;
