-- CreateEnum
CREATE TYPE "PlanType" AS ENUM ('PART_PRODUCTION', 'FULL_PRODUCTION');

-- AlterTable
ALTER TABLE "production_process" ADD COLUMN     "productionType" "PlanType" NOT NULL DEFAULT 'FULL_PRODUCTION';
