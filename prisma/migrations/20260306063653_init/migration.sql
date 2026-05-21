/*
  Warnings:

  - You are about to drop the column `requiredTimeline` on the `production_record_remainder` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "production_record_remainder" DROP COLUMN "requiredTimeline",
ADD COLUMN     "remainingTimeline" INTEGER NOT NULL DEFAULT 0;
