import { Request, Response } from "express";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import { CloudUploadResult } from "../../types/prisma-extend/TypePrismaExtend";
import successRes from "../../utils/responses/success-res/successRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import cloudDestroyer from "../../helper/asset-handler/cloudDestroyer";

/**
 * Permanently delete purchase order (hard delete)
 * Idempotent & safe for high-traffic environments
 */
const delSinglePurchaseOrderPermtCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { orderId }: { orderId?: string } = req.params;
  if (!orderId) {
    return notFoundRes(res, "Purchase order id is required.");
  }

  try {
    /**
     * Fetch required assets BEFORE deletion
     * (delete() will remove access)
     */
    const order = await prisma.purchase_orders.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        letterOfAcceptance: true,
        purchaseOrderDocs: true,
      },
    });

    if (!order) {
      return notFoundRes(res, "Purchase order not found.");
    }

    /**
     * Hard delete (idempotent-safe)
     * deleteMany does NOT throw if record is missing
     */
    await prisma.purchase_orders.deleteMany({
      where: { id: orderId },
    });

    /**
     * Fire-and-forget cloud cleanup
     * Never block API response
     */
    queueCloudCleanup(
      order.letterOfAcceptance as CloudUploadResult,
      order.purchaseOrderDocs as CloudUploadResult,
    );

    return successRes(res, "Purchase order permanently removed successfully.");
  } catch (error) {
    console.error("Permanent delete purchase order failed:", error);

    return internalServerError(
      res,
      "Unable to remove purchase order at the moment. Please try again later.",
    );
  }
};

export default delSinglePurchaseOrderPermtCtrl;

/**
 * Cloud cleanup helper
 * Non-blocking, failure-tolerant
 */
const queueCloudCleanup = async (
  loa: CloudUploadResult | null,
  po: CloudUploadResult | null,
): Promise<void> => {
  try {
    const tasks: Promise<unknown>[] = [];

    if (loa?.publicId) {
      tasks.push(cloudDestroyer(loa.publicId));
    }

    if (po?.publicId) {
      tasks.push(cloudDestroyer(po.publicId));
    }

    await Promise.allSettled(tasks);
  } catch (error) {
    /**
     * Never throw
     * Forward to monitoring in production (Sentry / Datadog)
     */
    console.warn("Cloud cleanup failed:", error);
  }
};
