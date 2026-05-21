/*
  Warnings:

  - You are about to alter the column `orderWeight` on the `purchase_orders` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - Made the column `zone` on table `purchase_orders` required. This step will fail if there are existing NULL values in that column.
  - Made the column `orderWeight` on table `purchase_orders` required. This step will fail if there are existing NULL values in that column.
  - Made the column `paymentTerm` on table `purchase_orders` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "purchase_orders" ALTER COLUMN "zone" SET NOT NULL,
ALTER COLUMN "orderWeight" SET NOT NULL,
ALTER COLUMN "orderWeight" SET DEFAULT 0.00,
ALTER COLUMN "orderWeight" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "paymentTerm" SET NOT NULL;
