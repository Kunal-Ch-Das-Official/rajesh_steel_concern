/*
  Warnings:

  - You are about to drop the column `orderQuantity` on the `purchase_orders` table. All the data in the column will be lost.
  - You are about to drop the column `quantityType` on the `purchase_orders` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "purchase_orders" DROP COLUMN "orderQuantity",
DROP COLUMN "quantityType";
