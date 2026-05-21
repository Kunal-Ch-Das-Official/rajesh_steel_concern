-- CreateEnum
CREATE TYPE "DispatchStatus" AS ENUM ('CREATED', 'APPROVED', 'PROCESSING', 'PACKING', 'PACKED', 'UNDER_INSPECTION', 'INSPECTION_APPROVED', 'INSPECTION_REJECTED', 'DOCUMENTS_PREPARED', 'READY_FOR_DISPATCH', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'RECEIVED_AT_SITE', 'ACCEPTED', 'REJECTED_AT_SITE', 'RETURN_INITIATED', 'RETURNED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('INVOICE', 'EWAY_BILL', 'DELIVERY_CHALLAN', 'TEST_CERTIFICATE', 'PACKING_LIST', 'PROOF_OF_DELIVERY', 'INSPECTION_REPORT');

-- CreateTable
CREATE TABLE "product_dispatch" (
    "id" TEXT NOT NULL,
    "dispatchNumber" TEXT NOT NULL,
    "purchaseOrderId" TEXT NOT NULL,
    "status" "DispatchStatus" NOT NULL DEFAULT 'CREATED',
    "transportProvider" TEXT,
    "vehicleNumber" TEXT,
    "lrNumber" TEXT,
    "driverContact" TEXT,
    "estimatedArrival" TIMESTAMP(3),
    "packedAt" TIMESTAMP(3),
    "inspectedAt" TIMESTAMP(3),
    "dispatchedAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "product_dispatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispatch_items" (
    "id" TEXT NOT NULL,
    "dispatchId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" DECIMAL(12,3) NOT NULL,
    "uom" TEXT NOT NULL DEFAULT 'PCS',
    "batchNumber" TEXT,
    "heatNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dispatch_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispatch_documents" (
    "id" TEXT NOT NULL,
    "dispatchId" TEXT NOT NULL,
    "type" "DocumentType" NOT NULL,
    "url" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dispatch_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispatch_status_log" (
    "id" TEXT NOT NULL,
    "dispatchId" TEXT NOT NULL,
    "status" "DispatchStatus" NOT NULL,
    "changedBy" TEXT NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dispatch_status_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product_dispatch_dispatchNumber_key" ON "product_dispatch"("dispatchNumber");

-- CreateIndex
CREATE UNIQUE INDEX "product_dispatch_purchaseOrderId_key" ON "product_dispatch"("purchaseOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "dispatch_items_productId_key" ON "dispatch_items"("productId");

-- CreateIndex
CREATE INDEX "dispatch_items_dispatchId_idx" ON "dispatch_items"("dispatchId");

-- CreateIndex
CREATE INDEX "dispatch_items_productId_idx" ON "dispatch_items"("productId");

-- CreateIndex
CREATE INDEX "dispatch_documents_dispatchId_idx" ON "dispatch_documents"("dispatchId");

-- CreateIndex
CREATE INDEX "dispatch_status_log_dispatchId_idx" ON "dispatch_status_log"("dispatchId");

-- AddForeignKey
ALTER TABLE "product_dispatch" ADD CONSTRAINT "product_dispatch_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_items" ADD CONSTRAINT "dispatch_items_dispatchId_fkey" FOREIGN KEY ("dispatchId") REFERENCES "product_dispatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_items" ADD CONSTRAINT "dispatch_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product_catalogue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_documents" ADD CONSTRAINT "dispatch_documents_dispatchId_fkey" FOREIGN KEY ("dispatchId") REFERENCES "product_dispatch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_status_log" ADD CONSTRAINT "dispatch_status_log_dispatchId_fkey" FOREIGN KEY ("dispatchId") REFERENCES "product_dispatch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
