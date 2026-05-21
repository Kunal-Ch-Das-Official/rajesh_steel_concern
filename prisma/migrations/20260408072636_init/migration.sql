/*
  Warnings:

  - You are about to drop the column `totalStages` on the `consignee_wise_production` table. All the data in the column will be lost.
  - You are about to drop the column `remainingStageQty` on the `consignee_wise_production_remainder` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "consignee_wise_production" DROP COLUMN "totalStages";

-- AlterTable
ALTER TABLE "consignee_wise_production_remainder" DROP COLUMN "remainingStageQty";
