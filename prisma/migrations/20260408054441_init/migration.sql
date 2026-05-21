-- DropForeignKey
ALTER TABLE "production_process" DROP CONSTRAINT "production_process_consigneeWiseProdId_fkey";

-- AddForeignKey
ALTER TABLE "production_process" ADD CONSTRAINT "production_process_consigneeWiseProdId_fkey" FOREIGN KEY ("consigneeWiseProdId") REFERENCES "consignee_wise_production"("id") ON DELETE CASCADE ON UPDATE CASCADE;
