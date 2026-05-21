import { Request, Response } from "express";
import { DispatchStatus, ActivityType, DocumentType } from "@prisma/client";
import prisma from "../../../prisma";
import cloudUploader from "../../../helper/asset-handler/cloudUploader";
import { Decimal } from "@prisma/client/runtime/client";

interface IDispatchItemInput {
  productId: string;
  quantity: number;
  qtyKgs: number;
  unitOfMeasure?: string;
}

const createDispatchCtrl = async (req: Request, res: Response) => {
  const { purchaseOrderId }: { purchaseOrderId?: string } = req.params;
  const files = req.files as Express.Multer.File[];

  const {
    dispatchNumber,
    transportProvider,
    vehicleNumber,
    lrNumber,
    driverContact,
    estimatedArrival,
    items,
    remarks,
    documentTypes, // 👈 NEW
  } = req.body;

  let uploadedDocs: {
    type: DocumentType;
    url: string;
    publicId: string;
  }[] = [];

  try {
    // 🔹 Validate PO
    if (!purchaseOrderId) {
      return res.status(400).json({ error: "Purchase Order ID is required" });
    }

    const po = await prisma.purchase_orders.findUnique({
      where: { id: purchaseOrderId },
    });

    if (!po) {
      return res.status(404).json({ error: "Purchase Order not found" });
    }

    // 🔹 Parse Items
    const parsedItems: IDispatchItemInput[] =
      typeof items === "string" ? JSON.parse(items) : items;

    if (!Array.isArray(parsedItems) || parsedItems.length === 0) {
      return res.status(400).json({ error: "Dispatch items required" });
    }

    // 🔹 Parse Document Types
    const parsedDocTypes: DocumentType[] = documentTypes
      ? JSON.parse(documentTypes)
      : [];

    // 🔹 Upload Files (OUTSIDE TX)
    if (files?.length) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        const upload = await cloudUploader(file, "dispatch-documents");

        if (!upload) continue;

        uploadedDocs.push({
          type: parsedDocTypes[i] ||  DocumentType.INVOICE,
          url: upload.accessUrl,
          publicId: upload.publicId,
        });
      }
    }

    // 🔥 TRANSACTION START
    const result = await prisma.$transaction(async (tx) => {
      // 🔹 STOCK VALIDATION FIRST (no partial deduction risk)
      const stockRecords = await Promise.all(
        parsedItems.map((item) =>
          tx.produced_item_stock.findUnique({
            where: { productId: item.productId },
          }),
        ),
      );

      parsedItems.forEach((item, index) => {
        const stock = stockRecords[index];

        if (!stock || stock.availableQtyNos < new Decimal(item.quantity)) {
          throw new Error(`Insufficient stock for product ${item.productId}`);
        }
      });

      // 🔹 STOCK UPDATE + HISTORY
      for (const item of parsedItems) {
        const updatedStock = await tx.produced_item_stock.update({
          where: { productId: item.productId },
          data: {
            availableQtyNos: { decrement: item.quantity },
            availableQtyKgs: { decrement: item.qtyKgs || 0 },
          },
        });

        await tx.ready_stock_activity_history.create({
          data: {
            activityType: ActivityType.DISPATCH,
            producedItemStockId: updatedStock.id,
            activityQtyNos: item.quantity,
            activityQtyKgs: item.qtyKgs || 0,
            itemMovedFrom: "READY_STOCK",
            itemMovedTo: `DISPATCH #${dispatchNumber}`,
          },
        });
      }

      // 🔹 CREATE DISPATCH
      return tx.product_dispatch.create({
        data: {
          dispatchNumber,
          purchaseOrderId,
          transportProvider,
          vehicleNumber,
          lrNumber,
          driverContact,
          estimatedArrival: estimatedArrival
            ? new Date(estimatedArrival)
            : null,
          remarks,
          status: DispatchStatus.CREATED,

          items: {
            createMany: {
              data: parsedItems.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                unitOfMeasure: item.unitOfMeasure || "NOS",
              })),
            },
          },

          documents: uploadedDocs.length
            ? {
                createMany: { data: uploadedDocs },
              }
            : undefined,

          statusLogs: {
            create: {
              status: DispatchStatus.CREATED,
              changedBy: (req as any).currentUser?.id || "SYSTEM",
              comment: "Dispatch created",
            },
          },
        },
        include: {
          items: true,
          documents: true,
          statusLogs: true,
        },
      });
    });

    return res.status(201).json({
      success: true,
      message: "Dispatch created successfully",
      data: result,
    });
  } catch (error: unknown) {
    console.error("Dispatch Error:", error);

    // 🔥 OPTIONAL CLEANUP (VERY IMPORTANT IN PROD)
    // delete uploadedDocs from cloud if needed

    return res.status(500).json({
      success: false,
      error: (error as Error).message || "Internal Server Error",
    });
  }
};

export default createDispatchCtrl;
