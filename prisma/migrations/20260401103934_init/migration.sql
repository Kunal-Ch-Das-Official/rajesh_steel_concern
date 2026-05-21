/*
  Warnings:

  - You are about to drop the column `deliveryMonthYear` on the `purchase_orders` table. All the data in the column will be lost.
  - Added the required column `deliveryDate` to the `purchase_orders` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "purchase_orders" DROP COLUMN "deliveryMonthYear",
ADD COLUMN     "deliveryDate" TIMESTAMP(3) NOT NULL;
