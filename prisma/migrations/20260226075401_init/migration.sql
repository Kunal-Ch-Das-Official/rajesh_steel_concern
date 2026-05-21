/*
  Warnings:

  - You are about to drop the column `achievedQty` on the `inhouse_production_micro_process_manager` table. All the data in the column will be lost.
  - You are about to drop the column `requiredQty` on the `inhouse_production_micro_process_manager` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "inhouse_production_micro_process_manager" DROP COLUMN "achievedQty",
DROP COLUMN "requiredQty",
ADD COLUMN     "netAchievedQtyNos" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "rejectionQtyNos" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "requiredQtyNos" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalAchievedQtyNos" INTEGER NOT NULL DEFAULT 0;
