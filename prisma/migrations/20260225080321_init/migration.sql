-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('INHOUSE_ENTRY', 'VENDOR_ENTRY', 'DISPATCH');

-- CreateTable
CREATE TABLE "produced_item_stock" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "availableQtyNos" INTEGER NOT NULL DEFAULT 0,
    "availableQtyKgs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "produced_item_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ready_stock_activity_history" (
    "id" TEXT NOT NULL,
    "activityType" "ActivityType" NOT NULL,
    "producedItemStockId" TEXT NOT NULL,
    "activityQtyNos" INTEGER NOT NULL DEFAULT 0,
    "movementQtyKgs" INTEGER NOT NULL DEFAULT 0,
    "itemMovedFrom" TEXT,
    "itemMovedTo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ready_stock_activity_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "produced_item_stock_productId_key" ON "produced_item_stock"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ready_stock_activity_history_producedItemStockId_key" ON "ready_stock_activity_history"("producedItemStockId");

-- AddForeignKey
ALTER TABLE "produced_item_stock" ADD CONSTRAINT "produced_item_stock_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product_catalogue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ready_stock_activity_history" ADD CONSTRAINT "ready_stock_activity_history_producedItemStockId_fkey" FOREIGN KEY ("producedItemStockId") REFERENCES "produced_item_stock"("id") ON DELETE CASCADE ON UPDATE CASCADE;
