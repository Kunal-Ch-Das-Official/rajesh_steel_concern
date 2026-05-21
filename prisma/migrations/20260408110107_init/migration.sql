-- CreateEnum
CREATE TYPE "QuantityStatus" AS ENUM ('FINISHED', 'UN_FINISHED');

-- AlterTable
ALTER TABLE "achieved_qty_from_process" ADD COLUMN     "status" "QuantityStatus" NOT NULL DEFAULT 'UN_FINISHED';
