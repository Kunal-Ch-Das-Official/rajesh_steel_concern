-- CreateEnum
CREATE TYPE "approval_status" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('INFO', 'SUCCESS', 'WARNING', 'ERROR');

-- CreateEnum
CREATE TYPE "Position" AS ENUM ('LOWER_1', 'LOWER_2', 'LOWER_3', 'LOWER_4', 'LOWER_5', 'LOWER_6', 'LOWER_7', 'LOWER_8', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ProductionStepType" AS ENUM ('VENDOR', 'INHOUSE');

-- CreateEnum
CREATE TYPE "ProcessStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'PAUSED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "MovementType" AS ENUM ('NEW_PURCHASE', 'START_PROCESS');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('DIRECTOR', 'EMPLOYEE', 'VENDOR', 'USER', 'HUMAN_RESOURCE');

-- CreateEnum
CREATE TYPE "DeviceType" AS ENUM ('singleDevice', 'multiDevice');

-- CreateEnum
CREATE TYPE "VendorJobStatus" AS ENUM ('OPEN', 'PARTIALLY_RECEIVED', 'CLOSED');

-- CreateTable
CREATE TABLE "achieved_qty_from_process" (
    "id" TEXT NOT NULL,
    "productionProcessId" TEXT NOT NULL,
    "currentStageName" TEXT NOT NULL,
    "achivedQtyNos" INTEGER NOT NULL DEFAULT 0,
    "achivedQtykgs" INTEGER NOT NULL DEFAULT 0,
    "rejectionQty" INTEGER NOT NULL DEFAULT 0,
    "finalQtyNos" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "achieved_qty_from_process_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consignee_details" (
    "id" TEXT NOT NULL,
    "quantity" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "rate" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "tenderId" TEXT NOT NULL,
    "purchaseOrderId" TEXT,

    CONSTRAINT "consignee_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "costing_approval_decision" (
    "id" TEXT NOT NULL,
    "approvalStatus" "approval_status" NOT NULL DEFAULT 'PENDING',
    "rejectionMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "operationDoneBy" TEXT,
    "costingId" TEXT NOT NULL,

    CONSTRAINT "costing_approval_decision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generate_weekly_payment" (
    "id" TEXT NOT NULL,
    "labourId" TEXT NOT NULL,
    "totalHours" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalPayment" TEXT NOT NULL,
    "paymentVoucher" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "generate_weekly_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inhouse_production" (
    "id" TEXT NOT NULL,
    "productionManagerId" TEXT NOT NULL,
    "typeOfWork" TEXT NOT NULL,
    "totalProducedItem" INTEGER NOT NULL DEFAULT 0,
    "totalPlayingHours" TEXT NOT NULL DEFAULT '0',
    "dateOfWork" TIMESTAMP(3) NOT NULL,
    "producedQuantity" INTEGER NOT NULL,
    "rejection" INTEGER NOT NULL DEFAULT 0,
    "lowProductionReason" TEXT,
    "eachItemTimeTook" TEXT,
    "costPerPiece" TEXT,
    "totalLabourCharges" TEXT,
    "machineId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "inhouse_production_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inhouse_production_labour" (
    "id" TEXT NOT NULL,
    "labourId" TEXT NOT NULL,
    "productionId" TEXT NOT NULL,
    "workingHour" TEXT NOT NULL,
    "dateOfWork" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isAbsent" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "inhouse_production_labour_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inhouse_production_bridge" (
    "id" TEXT NOT NULL,
    "productionProcessId" TEXT NOT NULL,
    "totalStage" INTEGER NOT NULL,
    "requiredQty" INTEGER NOT NULL DEFAULT 0,
    "isFinishedGood" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inhouse_production_bridge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inhouse_production_micro_process_manager" (
    "id" TEXT NOT NULL,
    "stageName" TEXT NOT NULL,
    "stageNumber" INTEGER NOT NULL DEFAULT 1,
    "inhouseProductionBridgeId" TEXT NOT NULL,
    "requiredQty" INTEGER NOT NULL DEFAULT 0,
    "achievedQty" INTEGER NOT NULL DEFAULT 0,
    "isQtyAchieved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inhouse_production_micro_process_manager_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "labour_details" (
    "id" TEXT NOT NULL,
    "labourName" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "dailyWage" TEXT NOT NULL,
    "isFixedWage" BOOLEAN NOT NULL DEFAULT false,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "labour_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "machine_list" (
    "id" TEXT NOT NULL,
    "machineName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "machine_list_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "entityType" TEXT,
    "entityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "notificationId" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "others_tender_quotation" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "place" TEXT,
    "zone" TEXT NOT NULL,
    "quotation" TEXT NOT NULL,
    "position" "Position" NOT NULL DEFAULT 'UNKNOWN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "documentId" TEXT NOT NULL,

    CONSTRAINT "others_tender_quotation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "process_assign_stock" (
    "id" TEXT NOT NULL,
    "productionRecordId" TEXT NOT NULL,
    "rawMaterialId" TEXT NOT NULL,
    "availableQtyNos" INTEGER NOT NULL DEFAULT 0,
    "availableQtyKgs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "process_assign_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_catalogue" (
    "id" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "itemDescription" TEXT NOT NULL,
    "itemMeasurement" TEXT NOT NULL,
    "itemPhoto" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "currentStock" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_catalogue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "production_process" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "stepNo" INTEGER NOT NULL,
    "stepName" TEXT NOT NULL,
    "stepType" "ProductionStepType" NOT NULL,
    "status" "ProcessStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "plannedQuantity" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "expectedDaysTook" INTEGER NOT NULL DEFAULT 0,
    "expectedDaysTookDate" TIMESTAMP(3),
    "maxCompletionLimit" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "isFinished" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "production_process_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "production_raw_consumption" (
    "id" TEXT NOT NULL,
    "productionProcessId" TEXT NOT NULL,
    "rawMaterialId" TEXT NOT NULL,
    "consumedQty" INTEGER NOT NULL,
    "consumedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processAssignStockId" TEXT NOT NULL,

    CONSTRAINT "production_raw_consumption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "production_record" (
    "id" TEXT NOT NULL,
    "purchaseOrderId" TEXT NOT NULL,
    "catalogueId" TEXT NOT NULL,
    "plannedQuantity" INTEGER NOT NULL,
    "isFinished" BOOLEAN NOT NULL DEFAULT false,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3),
    "requiredTimeline" INTEGER NOT NULL DEFAULT 0,
    "calculatedTimelineDate" TIMESTAMP(3) NOT NULL,
    "totalStages" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "production_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_orders" (
    "id" TEXT NOT NULL,
    "caseNo" TEXT,
    "orderingParty" TEXT NOT NULL,
    "PONumber" TEXT NOT NULL,
    "PODate" TIMESTAMP(3) NOT NULL,
    "zone" TEXT,
    "orderQuantity" INTEGER NOT NULL,
    "orderWeight" INTEGER,
    "deliveryPeriod" TEXT NOT NULL,
    "extendedDp" JSONB,
    "deliveryMonthYear" TEXT NOT NULL,
    "inspectionAgency" TEXT,
    "orderValue" INTEGER NOT NULL,
    "paymentTerm" TEXT,
    "securityDeposit" INTEGER,
    "duePayment" INTEGER,
    "currentStatus" TEXT NOT NULL,
    "orderDeliveryStatus" TEXT NOT NULL,
    "isCanceled" BOOLEAN NOT NULL DEFAULT false,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "letterOfAcceptance" JSONB,
    "purchaseOrderDocs" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "tenderId" TEXT NOT NULL,
    "itemId" TEXT,

    CONSTRAINT "purchase_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "push_subscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "push_subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "raw_goods_purchase" (
    "id" TEXT NOT NULL,
    "sellerName" TEXT,
    "quantity" INTEGER NOT NULL,
    "totalCost" INTEGER NOT NULL,
    "dateOfPurchase" TIMESTAMP(3) NOT NULL,
    "rawMaterialId" TEXT NOT NULL,
    "purchaseOrderId" TEXT NOT NULL,
    "processAssignStockId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "raw_goods_purchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "raw_materials" (
    "id" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "ratePerKg" INTEGER NOT NULL,
    "weightPerPcs" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "raw_materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "raw_material_stock" (
    "id" TEXT NOT NULL,
    "rawMaterialId" TEXT NOT NULL,
    "availableQtyNos" INTEGER NOT NULL DEFAULT 0,
    "availableQtyKgs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "raw_material_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_movement_record" (
    "id" TEXT NOT NULL,
    "rawMaterialStockId" TEXT NOT NULL,
    "typeOfMovement" "MovementType" NOT NULL,
    "rawPurchaseId" TEXT,
    "productionProcessId" TEXT,
    "movementQtyNos" INTEGER NOT NULL DEFAULT 0,
    "movementQtyKgs" INTEGER NOT NULL DEFAULT 0,
    "itemMovedFrom" TEXT,
    "itemMovedTo" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stock_movement_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tender_costing" (
    "id" TEXT NOT NULL,
    "costingFor" TEXT NOT NULL,
    "costingSheet" JSONB NOT NULL,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "isApproved" BOOLEAN,
    "approvedBy" TEXT,
    "amendment" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "creatorId" TEXT NOT NULL,
    "tenderId" TEXT NOT NULL,

    CONSTRAINT "tender_costing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tender_costing_raw_data" (
    "id" TEXT NOT NULL,
    "itemDescription" TEXT NOT NULL,
    "makingCharges" JSONB NOT NULL,
    "inwardCarriage" JSONB NOT NULL,
    "salesPromotion" TEXT NOT NULL,
    "profitMargin" TEXT NOT NULL,
    "freightCharges" JSONB NOT NULL,
    "gstCharges" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "costingSheetId" TEXT NOT NULL,

    CONSTRAINT "tender_costing_raw_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tender_documents" (
    "id" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "tenderFile" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "tender_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users_data" (
    "id" TEXT NOT NULL,
    "userName" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "emailId" TEXT NOT NULL,
    "isEmailVerified" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "password" TEXT,
    "isGoogleUser" BOOLEAN NOT NULL DEFAULT false,
    "avatar" TEXT,
    "avatarPublicId" TEXT,
    "phoneNumber" TEXT,
    "phoneVerified" BOOLEAN NOT NULL DEFAULT false,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "address" TEXT,
    "pinCode" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT,
    "ordersCount" INTEGER NOT NULL DEFAULT 0,
    "directorResponse" TEXT NOT NULL DEFAULT 'PENDING',
    "respondBy" TEXT,
    "respondAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isRemoved" BOOLEAN NOT NULL DEFAULT false,
    "costingDone" BOOLEAN NOT NULL DEFAULT false,
    "approved" BOOLEAN,

    CONSTRAINT "users_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users_passkey" (
    "id" TEXT NOT NULL,
    "credentialId" TEXT NOT NULL,
    "publicKey" TEXT NOT NULL,
    "counter" INTEGER NOT NULL,
    "deviceType" "DeviceType" NOT NULL DEFAULT 'singleDevice',
    "backedUp" BOOLEAN NOT NULL,
    "transports" JSONB,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_passkey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendor_production" (
    "id" TEXT NOT NULL,
    "processId" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "rate" INTEGER NOT NULL,
    "expectedDays" INTEGER NOT NULL,
    "calculateExpectedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "VendorJobStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vendor_production_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendor_receipt" (
    "id" TEXT NOT NULL,
    "vendorProductionId" TEXT NOT NULL,
    "sentId" TEXT,
    "receivedDate" TIMESTAMP(3) NOT NULL,
    "receivedQty" INTEGER NOT NULL,
    "rejectedQty" INTEGER NOT NULL DEFAULT 0,
    "remarks" TEXT NOT NULL,
    "truckNumber" TEXT,
    "transportProvider" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "vendor_receipt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendor_sent_record" (
    "id" TEXT NOT NULL,
    "vendorProductionId" TEXT NOT NULL,
    "sentDate" TIMESTAMP(3) NOT NULL,
    "sentQty" INTEGER NOT NULL,
    "remarks" TEXT NOT NULL,
    "truckNumber" TEXT NOT NULL,
    "transportProvider" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vendor_sent_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_RawMaterials" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_RawMaterials_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "achieved_qty_from_process_productionProcessId_key" ON "achieved_qty_from_process"("productionProcessId");

-- CreateIndex
CREATE UNIQUE INDEX "consignee_details_id_key" ON "consignee_details"("id");

-- CreateIndex
CREATE UNIQUE INDEX "inhouse_production_labour_labourId_productionId_key" ON "inhouse_production_labour"("labourId", "productionId");

-- CreateIndex
CREATE UNIQUE INDEX "inhouse_production_bridge_productionProcessId_key" ON "inhouse_production_bridge"("productionProcessId");

-- CreateIndex
CREATE UNIQUE INDEX "labour_details_phoneNumber_key" ON "labour_details"("phoneNumber");

-- CreateIndex
CREATE UNIQUE INDEX "machine_list_machineName_key" ON "machine_list"("machineName");

-- CreateIndex
CREATE INDEX "user_notification_userId_idx" ON "user_notification"("userId");

-- CreateIndex
CREATE INDEX "user_notification_userId_isRead_idx" ON "user_notification"("userId", "isRead");

-- CreateIndex
CREATE UNIQUE INDEX "others_tender_quotation_id_key" ON "others_tender_quotation"("id");

-- CreateIndex
CREATE UNIQUE INDEX "process_assign_stock_productionRecordId_rawMaterialId_key" ON "process_assign_stock"("productionRecordId", "rawMaterialId");

-- CreateIndex
CREATE UNIQUE INDEX "production_record_purchaseOrderId_key" ON "production_record"("purchaseOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_tenderId_key" ON "purchase_orders"("tenderId");

-- CreateIndex
CREATE INDEX "purchase_orders_itemId_idx" ON "purchase_orders"("itemId");

-- CreateIndex
CREATE UNIQUE INDEX "push_subscription_endpoint_key" ON "push_subscription"("endpoint");

-- CreateIndex
CREATE INDEX "push_subscription_userId_idx" ON "push_subscription"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "raw_material_stock_rawMaterialId_key" ON "raw_material_stock"("rawMaterialId");

-- CreateIndex
CREATE UNIQUE INDEX "users_data_userName_key" ON "users_data"("userName");

-- CreateIndex
CREATE UNIQUE INDEX "users_data_emailId_key" ON "users_data"("emailId");

-- CreateIndex
CREATE UNIQUE INDEX "users_passkey_credentialId_key" ON "users_passkey"("credentialId");

-- CreateIndex
CREATE INDEX "users_passkey_userId_idx" ON "users_passkey"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "vendor_production_processId_key" ON "vendor_production"("processId");

-- CreateIndex
CREATE INDEX "_RawMaterials_B_index" ON "_RawMaterials"("B");

-- AddForeignKey
ALTER TABLE "achieved_qty_from_process" ADD CONSTRAINT "achieved_qty_from_process_productionProcessId_fkey" FOREIGN KEY ("productionProcessId") REFERENCES "production_process"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consignee_details" ADD CONSTRAINT "consignee_details_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "tender_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consignee_details" ADD CONSTRAINT "consignee_details_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "costing_approval_decision" ADD CONSTRAINT "costing_approval_decision_operationDoneBy_fkey" FOREIGN KEY ("operationDoneBy") REFERENCES "users_data"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "costing_approval_decision" ADD CONSTRAINT "costing_approval_decision_costingId_fkey" FOREIGN KEY ("costingId") REFERENCES "tender_costing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generate_weekly_payment" ADD CONSTRAINT "generate_weekly_payment_labourId_fkey" FOREIGN KEY ("labourId") REFERENCES "labour_details"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inhouse_production" ADD CONSTRAINT "inhouse_production_productionManagerId_fkey" FOREIGN KEY ("productionManagerId") REFERENCES "inhouse_production_micro_process_manager"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inhouse_production" ADD CONSTRAINT "inhouse_production_machineId_fkey" FOREIGN KEY ("machineId") REFERENCES "machine_list"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inhouse_production_labour" ADD CONSTRAINT "inhouse_production_labour_labourId_fkey" FOREIGN KEY ("labourId") REFERENCES "labour_details"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inhouse_production_labour" ADD CONSTRAINT "inhouse_production_labour_productionId_fkey" FOREIGN KEY ("productionId") REFERENCES "inhouse_production"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inhouse_production_bridge" ADD CONSTRAINT "inhouse_production_bridge_productionProcessId_fkey" FOREIGN KEY ("productionProcessId") REFERENCES "production_process"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inhouse_production_micro_process_manager" ADD CONSTRAINT "inhouse_production_micro_process_manager_inhouseProduction_fkey" FOREIGN KEY ("inhouseProductionBridgeId") REFERENCES "inhouse_production_bridge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_notification" ADD CONSTRAINT "user_notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users_data"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_notification" ADD CONSTRAINT "user_notification_notificationId_fkey" FOREIGN KEY ("notificationId") REFERENCES "notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "others_tender_quotation" ADD CONSTRAINT "others_tender_quotation_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "tender_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "process_assign_stock" ADD CONSTRAINT "process_assign_stock_productionRecordId_fkey" FOREIGN KEY ("productionRecordId") REFERENCES "production_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "process_assign_stock" ADD CONSTRAINT "process_assign_stock_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "raw_materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_process" ADD CONSTRAINT "production_process_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "production_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_raw_consumption" ADD CONSTRAINT "production_raw_consumption_productionProcessId_fkey" FOREIGN KEY ("productionProcessId") REFERENCES "production_process"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_raw_consumption" ADD CONSTRAINT "production_raw_consumption_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "raw_materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_raw_consumption" ADD CONSTRAINT "production_raw_consumption_processAssignStockId_fkey" FOREIGN KEY ("processAssignStockId") REFERENCES "process_assign_stock"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_record" ADD CONSTRAINT "production_record_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_record" ADD CONSTRAINT "production_record_catalogueId_fkey" FOREIGN KEY ("catalogueId") REFERENCES "product_catalogue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "tender_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "product_catalogue"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_subscription" ADD CONSTRAINT "push_subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users_data"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raw_goods_purchase" ADD CONSTRAINT "raw_goods_purchase_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "raw_materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raw_goods_purchase" ADD CONSTRAINT "raw_goods_purchase_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raw_goods_purchase" ADD CONSTRAINT "raw_goods_purchase_processAssignStockId_fkey" FOREIGN KEY ("processAssignStockId") REFERENCES "process_assign_stock"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raw_material_stock" ADD CONSTRAINT "raw_material_stock_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "raw_materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movement_record" ADD CONSTRAINT "stock_movement_record_rawMaterialStockId_fkey" FOREIGN KEY ("rawMaterialStockId") REFERENCES "raw_material_stock"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movement_record" ADD CONSTRAINT "stock_movement_record_rawPurchaseId_fkey" FOREIGN KEY ("rawPurchaseId") REFERENCES "raw_goods_purchase"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movement_record" ADD CONSTRAINT "stock_movement_record_productionProcessId_fkey" FOREIGN KEY ("productionProcessId") REFERENCES "production_process"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tender_costing" ADD CONSTRAINT "tender_costing_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "users_data"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tender_costing" ADD CONSTRAINT "tender_costing_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "tender_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tender_costing_raw_data" ADD CONSTRAINT "tender_costing_raw_data_costingSheetId_fkey" FOREIGN KEY ("costingSheetId") REFERENCES "tender_costing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_passkey" ADD CONSTRAINT "users_passkey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users_data"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_production" ADD CONSTRAINT "vendor_production_processId_fkey" FOREIGN KEY ("processId") REFERENCES "production_process"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_production" ADD CONSTRAINT "vendor_production_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "users_data"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_receipt" ADD CONSTRAINT "vendor_receipt_vendorProductionId_fkey" FOREIGN KEY ("vendorProductionId") REFERENCES "vendor_production"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_receipt" ADD CONSTRAINT "vendor_receipt_sentId_fkey" FOREIGN KEY ("sentId") REFERENCES "vendor_sent_record"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_sent_record" ADD CONSTRAINT "vendor_sent_record_vendorProductionId_fkey" FOREIGN KEY ("vendorProductionId") REFERENCES "vendor_production"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RawMaterials" ADD CONSTRAINT "_RawMaterials_A_fkey" FOREIGN KEY ("A") REFERENCES "raw_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RawMaterials" ADD CONSTRAINT "_RawMaterials_B_fkey" FOREIGN KEY ("B") REFERENCES "tender_costing_raw_data"("id") ON DELETE CASCADE ON UPDATE CASCADE;
