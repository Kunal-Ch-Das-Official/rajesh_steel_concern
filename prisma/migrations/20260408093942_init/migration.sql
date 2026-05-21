/*
  Warnings:

  - You are about to drop the column `productionManagerId` on the `inhouse_production` table. All the data in the column will be lost.
  - You are about to drop the `inhouse_production_bridge` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `inhouse_production_micro_process_manager` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `processId` to the `inhouse_production` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "inhouse_production" DROP CONSTRAINT "inhouse_production_productionManagerId_fkey";

-- DropForeignKey
ALTER TABLE "inhouse_production_bridge" DROP CONSTRAINT "inhouse_production_bridge_productionProcessId_fkey";

-- DropForeignKey
ALTER TABLE "inhouse_production_micro_process_manager" DROP CONSTRAINT "inhouse_production_micro_process_manager_inhouseProduction_fkey";

-- AlterTable
ALTER TABLE "inhouse_production" DROP COLUMN "productionManagerId",
ADD COLUMN     "processId" TEXT NOT NULL;

-- DropTable
DROP TABLE "inhouse_production_bridge";

-- DropTable
DROP TABLE "inhouse_production_micro_process_manager";

-- AddForeignKey
ALTER TABLE "inhouse_production" ADD CONSTRAINT "inhouse_production_processId_fkey" FOREIGN KEY ("processId") REFERENCES "production_process"("id") ON DELETE CASCADE ON UPDATE CASCADE;
