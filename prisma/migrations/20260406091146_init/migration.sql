/*
  Warnings:

  - A unique constraint covering the columns `[consigneeId]` on the table `consignee_wise_production` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "consignee_wise_production_consigneeId_key" ON "consignee_wise_production"("consigneeId");

-- AddForeignKey
ALTER TABLE "consignee_wise_production" ADD CONSTRAINT "consignee_wise_production_consigneeId_fkey" FOREIGN KEY ("consigneeId") REFERENCES "consignee_details"("id") ON DELETE CASCADE ON UPDATE CASCADE;
