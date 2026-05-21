/*
  Warnings:

  - You are about to drop the column `caseNo` on the `purchase_orders` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[PONumber]` on the table `purchase_orders` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "purchase_orders" DROP COLUMN "caseNo";

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_PONumber_key" ON "purchase_orders"("PONumber");
