-- CreateEnum
CREATE TYPE "QuantityType" AS ENUM ('NOS', 'SET');

-- AlterTable
ALTER TABLE "purchase_orders" ADD COLUMN     "quantityType" "QuantityType" NOT NULL DEFAULT 'NOS';
