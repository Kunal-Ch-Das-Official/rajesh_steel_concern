import { Request, Response } from "express";
import prisma from "../../../prisma";
import { v4 as uuid } from "uuid";

import internalServerError from "../../../utils/responses/server-error/internalServerError";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import successRes from "../../../utils/responses/success-res/successRes";

/* -------------------------------------------------------------------------- */
/* Types */
/* -------------------------------------------------------------------------- */

type ReceiptBody = {
  receivedDate: string | Date;
  receivedQty: number | string;
  rejectedQty?: number | string;
  remarks?: string;
  truckNumber?: string;
  transportProvider?: string;
};

/* -------------------------------------------------------------------------- */
/* Helpers */
/* -------------------------------------------------------------------------- */

const parseNumber = (value: unknown): number => {
  if (value === undefined || value === null || value === "") return 0;
  const num = Number(value);
  if (!Number.isFinite(num)) return NaN;
  return num;
};

const isValidDate = (value: unknown): value is string | Date => {
  if (!value) return false;
  const date = new Date(value as string | Date);
  return !Number.isNaN(date.getTime());
};

/* -------------------------------------------------------------------------- */
/* Controller */
/* -------------------------------------------------------------------------- */

const addReceiptRecordCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { productionId, sentId } = req.params as {
    productionId?: string;
    sentId?: string;
  };

  if (!productionId || !sentId) {
    return badRequestRes(res, "Production ID and Sent ID are required.");
  }

  const {
    receivedDate,
    receivedQty,
    rejectedQty,
    remarks,
    truckNumber,
    transportProvider,
  } = req.body as ReceiptBody;

  /* ---------------- Validate Date ---------------- */

  if (!isValidDate(receivedDate)) {
    return badRequestRes(res, "Invalid received date.");
  }

  const parsedReceivedDate = new Date(receivedDate);

  /* ---------------- Validate Quantity ---------------- */

  const normalizedReceivedQty = parseNumber(receivedQty);
  const normalizedRejectedQty = parseNumber(rejectedQty);

  if (!Number.isFinite(normalizedReceivedQty) || normalizedReceivedQty <= 0) {
    return badRequestRes(res, "Received quantity must be greater than 0.");
  }

  if (!Number.isFinite(normalizedRejectedQty) || normalizedRejectedQty < 0) {
    return badRequestRes(res, "Rejected quantity cannot be negative.");
  }

  if (normalizedRejectedQty > normalizedReceivedQty) {
    return badRequestRes(
      res,
      "Rejected quantity cannot exceed received quantity.",
    );
  }

  try {
    await prisma.$transaction(async (tx) => {
      /* ---------------- Fetch Vendor Production ---------------- */

      const vendorProduction = await tx.vendor_production.findUnique({
        where: { id: productionId },
        select: {
          id: true,
          status: true,
          vendorRef: {
            select: {
              fullName: true,
            },
          },
          productionProcessRel: {
            select: {
              consigneeWiseProductionRecord: {
                include: {
                  productionRecordRel: {
                    select: {
                      catalogueId: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!vendorProduction) {
        throw new Error("VENDOR_PRODUCTION_NOT_FOUND");
      }

      const productCatalogueId =
        vendorProduction.productionProcessRel.consigneeWiseProductionRecord
          .productionRecordRel.catalogueId;

      if (!productCatalogueId) {
        throw new Error("PRODUCT_NOT_LINKED");
      }

      /* ---------------- Fetch Sent Record ---------------- */

      const sentRecord = await tx.vendor_sent_record.findUnique({
        where: { id: sentId },
        select: {
          id: true,
          vendorProductionId: true,
          sentQty: true,
        },
      });

      if (!sentRecord) {
        throw new Error("SENT_RECORD_NOT_FOUND");
      }

      if (sentRecord.vendorProductionId !== productionId) {
        throw new Error("SENT_RECORD_MISMATCH");
      }

      const sentQty = Number(sentRecord.sentQty);

      /* ---------------- Calculate Total Received for this specific Sent Batch ---------------- */

      const currentBatchAgg = await tx.vendor_receipt.aggregate({
        where: { sentId },
        _sum: {
          receivedQty: true,
        },
      });

      const totalReceivedForBatch = currentBatchAgg._sum.receivedQty ?? 0;

      // Prevent over-receiving against the specific dispatch (Sent Record)
      if (totalReceivedForBatch + normalizedReceivedQty > sentQty) {
        throw new Error("RECEIVED_QTY_EXCEEDS_SENT");
      }

      /* ---------------- Ensure Stock Record Exists ---------------- */

      const stock = await tx.produced_item_stock.findUnique({
        where: { productId: productCatalogueId },
        select: { id: true },
      });

      if (!stock) {
        throw new Error("STOCK_NOT_FOUND");
      }

      /* ---------------- Create Receipt Record ---------------- */

      await tx.vendor_receipt.create({
        data: {
          id: uuid(),
          vendorProductionId: productionId,
          sentId,
          receivedDate: parsedReceivedDate,
          receivedQty: normalizedReceivedQty,
          rejectedQty: normalizedRejectedQty,
          remarks: remarks || "Not available",
          truckNumber: truckNumber?.trim() || null,
          transportProvider: transportProvider?.trim() || null,
        },
      });

      /* ---------------- Update Inventory Stock ---------------- */

      const updatedStock = await tx.produced_item_stock.update({
        where: { productId: productCatalogueId },
        data: {
          availableQtyNos: {
            increment: normalizedReceivedQty,
          },
          totalRejectedQty: {
            increment: normalizedRejectedQty,
          },
        },
        select: { id: true },
      });

      /* ---------------- Ready Stock Activity Log ---------------- */

      await tx.ready_stock_activity_history.create({
        data: {
          id: uuid(),
          activityType: "VENDOR_ENTRY",
          producedItemStockId: updatedStock.id,
          activityQtyNos: normalizedReceivedQty,
          activityQtyRejectionNos: normalizedRejectedQty,
          itemMovedFrom: vendorProduction.vendorRef.fullName,
          itemMovedTo: remarks?.trim() || null,
        },
      });

      /* ---------------- Status Automation Logic ---------------- */

      // 1. Get total sent across ALL batches for this production
      const totalSentAgg = await tx.vendor_sent_record.aggregate({
        where: { vendorProductionId: productionId },
        _sum: { sentQty: true },
      });

      // 2. Get total received + rejected across ALL receipts for this production
      const totalReceiptAgg = await tx.vendor_receipt.aggregate({
        where: { vendorProductionId: productionId },
        _sum: {
          receivedQty: true,
          rejectedQty: true,
        },
      });

      const overallSent = totalSentAgg._sum.sentQty ?? 0;
      const overallReceived = totalReceiptAgg._sum.receivedQty ?? 0;
      const overallRejected = totalReceiptAgg._sum.rejectedQty ?? 0;

      const totalProcessed = overallReceived + overallRejected;

      let targetStatus: "PARTIALLY_RECEIVED" | "CLOSED" = "PARTIALLY_RECEIVED";

      // If Dispatched (Sent) is covered by In-Hand (Received) + Anomaly (Rejected)
      if (totalProcessed >= overallSent && overallSent > 0) {
        targetStatus = "CLOSED";
      }

      // Update the main production record status
      await tx.vendor_production.update({
        where: { id: productionId },
        data: { status: targetStatus },
      });
    });

    return successRes(
      res,
      "Vendor receipt record has been successfully created and production status updated.",
    );
  } catch (error: unknown) {
    if (!(error instanceof Error)) {
      return internalServerError(res, "Unexpected error occurred.");
    }

    switch (error.message) {
      case "VENDOR_PRODUCTION_NOT_FOUND":
        return notFoundRes(res, "Vendor production record not found.");

      case "SENT_RECORD_NOT_FOUND":
        return notFoundRes(res, "Sent record not found.");

      case "STOCK_NOT_FOUND":
        return notFoundRes(res, "Produced item stock record not found.");

      case "SENT_RECORD_MISMATCH":
        return badRequestRes(
          res,
          "Sent record does not belong to this production.",
        );

      case "RECEIVED_QTY_EXCEEDS_SENT":
        return badRequestRes(
          res,
          "Receiving quantity exceeds sent quantity for this batch.",
        );

      case "PRODUCT_NOT_LINKED":
        return internalServerError(
          res,
          "Product catalogue is not linked properly.",
        );

      default:
        console.error("addReceiptRecordCtrl Error:", error);
        return internalServerError(
          res,
          "Something went wrong. Please try again later.",
        );
    }
  }
};

export default addReceiptRecordCtrl;
