/*
  Warnings:

  - You are about to drop the column `uom` on the `dispatch_items` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "InspectionStatus" AS ENUM ('PENDING', 'COMPLETED', 'REJECTED');

-- CreateEnum
CREATE TYPE "InspectionResultStatus" AS ENUM ('NOT_DONE_YET', 'PASS', 'FAILED');

-- CreateEnum
CREATE TYPE "InspectionPhase" AS ENUM ('INSPECTION', 'RE_INSPECTION');

-- CreateEnum
CREATE TYPE "InspectionCallType" AS ENUM ('INSPECTION_CALL', 'RE_INSPECTION_CALL');

-- AlterTable
ALTER TABLE "dispatch_items" DROP COLUMN "uom",
ADD COLUMN     "unitOfMeasure" TEXT NOT NULL DEFAULT 'NOS';

-- CreateTable
CREATE TABLE "inspection_process" (
    "id" TEXT NOT NULL,
    "inspectionStatus" "InspectionStatus" NOT NULL DEFAULT 'PENDING',
    "inspectionResultStatus" "InspectionResultStatus" NOT NULL DEFAULT 'NOT_DONE_YET',
    "inspectionDocuments" JSONB,
    "rejectionReason" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "inspectionDate" TIMESTAMP(3),
    "inspectionCallId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inspection_process_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inspection_call" (
    "id" TEXT NOT NULL,
    "callType" "InspectionCallType" NOT NULL DEFAULT 'INSPECTION_CALL',
    "callDocument" JSONB,
    "isCallUpload" BOOLEAN NOT NULL DEFAULT false,
    "submittedAt" TIMESTAMP(3),
    "purchaseOrderId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inspection_call_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "inspection_process" ADD CONSTRAINT "inspection_process_inspectionCallId_fkey" FOREIGN KEY ("inspectionCallId") REFERENCES "inspection_call"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inspection_call" ADD CONSTRAINT "inspection_call_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
