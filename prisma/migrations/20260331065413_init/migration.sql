/*
  Warnings:

  - The `rate` column on the `consignee_details` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `eachItemTimeTook` column on the `inhouse_production` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `costPerPiece` column on the `inhouse_production` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `totalLabourCharges` column on the `inhouse_production` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `workingHour` column on the `inhouse_production_labour` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to alter the column `availableQtyNos` on the `produced_item_stock` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `availableQtyKgs` on the `produced_item_stock` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `currentStock` on the `product_catalogue` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `itemWeight` on the `product_catalogue` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `orderValue` on the `purchase_orders` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `securityDeposit` on the `purchase_orders` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `duePayment` on the `purchase_orders` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `totalCost` on the `raw_goods_purchase` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `ratePerKg` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `inwardCarriageCharge` on the `raw_materials` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `rate` on the `vendor_production` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - Made the column `itemWeight` on table `product_catalogue` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "consignee_details" DROP COLUMN "rate",
ADD COLUMN     "rate" DECIMAL(10,2) NOT NULL DEFAULT 0.00;

-- AlterTable
ALTER TABLE "inhouse_production" DROP COLUMN "eachItemTimeTook",
ADD COLUMN     "eachItemTimeTook" DECIMAL(10,2) NOT NULL DEFAULT 0.00,
DROP COLUMN "costPerPiece",
ADD COLUMN     "costPerPiece" DECIMAL(10,2) NOT NULL DEFAULT 0.00,
DROP COLUMN "totalLabourCharges",
ADD COLUMN     "totalLabourCharges" DECIMAL(10,2) NOT NULL DEFAULT 0.00;

-- AlterTable
ALTER TABLE "inhouse_production_labour" DROP COLUMN "workingHour",
ADD COLUMN     "workingHour" DECIMAL(10,2) NOT NULL DEFAULT 0.00;

-- AlterTable
ALTER TABLE "produced_item_stock" ALTER COLUMN "availableQtyNos" SET DEFAULT 0.00,
ALTER COLUMN "availableQtyNos" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "availableQtyKgs" SET DEFAULT 0.00,
ALTER COLUMN "availableQtyKgs" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "product_catalogue" ALTER COLUMN "currentStock" SET DEFAULT 0.00,
ALTER COLUMN "currentStock" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "itemWeight" SET NOT NULL,
ALTER COLUMN "itemWeight" SET DEFAULT 0.00,
ALTER COLUMN "itemWeight" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "purchase_orders" ALTER COLUMN "orderValue" SET DEFAULT 0.00,
ALTER COLUMN "orderValue" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "securityDeposit" SET DEFAULT 0.00,
ALTER COLUMN "securityDeposit" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "duePayment" SET DEFAULT 0.00,
ALTER COLUMN "duePayment" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "raw_goods_purchase" ALTER COLUMN "totalCost" SET DEFAULT 0.00,
ALTER COLUMN "totalCost" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "raw_materials" ALTER COLUMN "ratePerKg" DROP NOT NULL,
ALTER COLUMN "ratePerKg" SET DEFAULT 0.00,
ALTER COLUMN "ratePerKg" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "inwardCarriageCharge" DROP NOT NULL,
ALTER COLUMN "inwardCarriageCharge" SET DEFAULT 0.00,
ALTER COLUMN "inwardCarriageCharge" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "vendor_production" ALTER COLUMN "rate" SET DEFAULT 0.00,
ALTER COLUMN "rate" SET DATA TYPE DECIMAL(10,2);
