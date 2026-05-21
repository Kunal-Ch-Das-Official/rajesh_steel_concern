-- AlterTable
ALTER TABLE "inspection_call" ADD COLUMN     "inspectionDate" TIMESTAMP(3),
ADD COLUMN     "inspectionDateNos" INTEGER NOT NULL DEFAULT 0;
