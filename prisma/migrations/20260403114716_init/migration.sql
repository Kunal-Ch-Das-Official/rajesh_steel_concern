/*
  Warnings:

  - You are about to drop the column `zone` on the `purchase_orders` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "production_record" ADD COLUMN     "quantityType" "QuantityType" NOT NULL DEFAULT 'NOS';

-- AlterTable
ALTER TABLE "purchase_orders" DROP COLUMN "zone";
