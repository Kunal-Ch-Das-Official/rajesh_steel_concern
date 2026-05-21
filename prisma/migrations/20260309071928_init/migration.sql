/*
  Warnings:

  - You are about to drop the column `machineId` on the `inhouse_production` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "inhouse_production" DROP CONSTRAINT "inhouse_production_machineId_fkey";

-- DropIndex
DROP INDEX "inhouse_production_labour_labourId_productionId_key";

-- AlterTable
ALTER TABLE "inhouse_production" DROP COLUMN "machineId";

-- AlterTable
ALTER TABLE "inhouse_production_labour" ADD COLUMN     "machineId" TEXT,
ADD COLUMN     "taskType" TEXT,
ALTER COLUMN "isAbsent" SET DEFAULT false;

-- CreateIndex
CREATE INDEX "inhouse_production_labour_productionId_idx" ON "inhouse_production_labour"("productionId");

-- AddForeignKey
ALTER TABLE "inhouse_production_labour" ADD CONSTRAINT "inhouse_production_labour_machineId_fkey" FOREIGN KEY ("machineId") REFERENCES "machine_list"("id") ON DELETE SET NULL ON UPDATE CASCADE;
