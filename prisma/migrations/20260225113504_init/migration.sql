/*
  Warnings:

  - You are about to drop the column `movementQtyKgs` on the `ready_stock_activity_history` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ready_stock_activity_history" DROP COLUMN "movementQtyKgs",
ADD COLUMN     "activityQtyKgs" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "activityQtyRejectionNos" INTEGER NOT NULL DEFAULT 0;
