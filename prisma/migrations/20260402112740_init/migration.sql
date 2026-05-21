/*
  Warnings:

  - You are about to drop the column `deliveryDate` on the `purchase_orders` table. All the data in the column will be lost.
  - You are about to drop the column `deliveryPeriod` on the `purchase_orders` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "purchase_orders" DROP COLUMN "deliveryDate",
DROP COLUMN "deliveryPeriod";
