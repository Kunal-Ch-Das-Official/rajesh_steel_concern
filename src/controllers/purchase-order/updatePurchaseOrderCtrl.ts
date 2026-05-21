import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import prisma from "../../prisma";
import unprocessableRes from "../../utils/responses/client-error/unprocessableRes";
import cloudUploader from "../../helper/asset-handler/cloudUploader";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import cloudDestroyer from "../../helper/asset-handler/cloudDestroyer";
import successRes from "../../utils/responses/success-res/successRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import { CloudUploadResult } from "../../types/prisma-extend/TypePrismaExtend";

/* ---------- Utility parsers (Consistent with Register Ctrl) ---------- */

const parseDecimalOrThrow = (
  val: unknown,
  fieldName: string,
): Prisma.Decimal => {
  const cleaned = String(val ?? "0").replace(/[^\d.-]/g, "");
  if (!cleaned || cleaned === "." || cleaned === "-") {
    throw new Error(`${fieldName} must be a valid number`);
  }
  const decimalVal = new Prisma.Decimal(cleaned);
  if (decimalVal.abs().greaterThan(99999999.99)) {
    throw new Error(`${fieldName} exceeds database limit`);
  }
  return decimalVal;
};

const parseDateOrThrow = (val: unknown, fieldName: string): Date => {
  const d = val instanceof Date ? val : new Date(String(val));
  if (!d || Number.isNaN(d.getTime())) {
    throw new Error(`${fieldName} is not a valid date`);
  }
  return d;
};

/* ---------- Controller ---------- */

const updatePurchaseOrderCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { purchaseOrderId } = req.params as { purchaseOrderId?: string };

  try {
    const body = req.body;

    // 1. Check existence
    const existingPO = await prisma.purchase_orders.findUnique({
      where: { id: purchaseOrderId },
      include: { consigneeRel: true },
    });

    if (!existingPO) {
      return unprocessableRes(res, "Purchase order not found.");
    }

    // 2. Parse JSON strings from FormData (Crucial for Frontend compatibility)
    let parsedTimeline = existingPO.deliveryTimelineDetails;
    if (body.deliveryTimeline) {
      try {
        parsedTimeline = JSON.parse(body.deliveryTimeline);
      } catch (e) {
        return badRequestRes(res, "Invalid delivery timeline format.");
      }
    }

    let parsedConsigneeIds: string[] = [];
    if (body.consigneeIds) {
      try {
        parsedConsigneeIds = JSON.parse(body.consigneeIds);
      } catch (e) {
        // If parsing fails, we stick to existing connections
        parsedConsigneeIds = existingPO.consigneeRel.map((c) => c.id);
      }
    }

    // 3. Handle Files
    const files = (req.files as any) || {};
    const loaFile = files.letter_of_acceptance?.[0];
    const poFile = files.purchase_order_docs?.[0];

    if (loaFile && poFile) {
      return badRequestRes(res, "Upload either LOA or PO docs, not both.");
    }

    let loaUpload: CloudUploadResult | null = null;
    let poUpload: CloudUploadResult | null = null;

    if (loaFile) {
      loaUpload = (await cloudUploader(
        loaFile,
        "loa-documents",
      )) as CloudUploadResult;
    }
    if (poFile) {
      poUpload = (await cloudUploader(
        poFile,
        "po-documents",
      )) as CloudUploadResult;
    }

    // 4. Execute Transaction
    await prisma.$transaction(async (tx) => {
      await tx.purchase_orders.update({
        where: { id: purchaseOrderId },
        data: {
          orderingParty: body.orderingParty ?? existingPO.orderingParty,
          PONumber: body.PONumber ?? existingPO.PONumber,
          PODate: body.PODate
            ? parseDateOrThrow(body.PODate, "PODate")
            : existingPO.PODate,

          orderWeight: body.orderWeight
            ? parseDecimalOrThrow(body.orderWeight, "orderWeight")
            : existingPO.orderWeight,

          inspectionAgency:
            body.inspectionAgency ?? existingPO.inspectionAgency,

          orderValue: body.orderValue
            ? parseDecimalOrThrow(body.orderValue, "orderValue")
            : existingPO.orderValue,

          paymentTerm: body.paymentTerm ?? existingPO.paymentTerm,

          securityDeposit:
            body.securityDeposit !== undefined
              ? parseDecimalOrThrow(body.securityDeposit, "securityDeposit")
              : existingPO.securityDeposit,

          itemId: body.itemId ?? existingPO.itemId,

          // Update the JSON timeline
          deliveryTimelineDetails: parsedTimeline as any,

          // Update Files only if new ones were uploaded
          letterOfAcceptance: loaUpload
            ? (loaUpload as any)
            : existingPO.letterOfAcceptance,
          purchaseOrderDocs: poUpload
            ? (poUpload as any)
            : existingPO.purchaseOrderDocs,

          // Sync many-to-many/one-to-many relations with Consignees
          consigneeRel: body.consigneeIds
            ? {
                set: [], // Clear existing connections
                connect: parsedConsigneeIds.map((id) => ({ id })), // Connect new list
              }
            : undefined,
        },
      });
    });

    // 5. Cleanup Old Cloud Files (Post-Transaction)
    if (loaUpload && existingPO.letterOfAcceptance) {
      const oldLoa = existingPO.letterOfAcceptance as any;
      if (oldLoa?.publicId) await cloudDestroyer(oldLoa.publicId);
    }
    if (poUpload && existingPO.purchaseOrderDocs) {
      const oldPo = existingPO.purchaseOrderDocs as any;
      if (oldPo?.publicId) await cloudDestroyer(oldPo.publicId);
    }

    return successRes(res, "Purchase order updated successfully.");
  } catch (error) {
    // Rollback uploaded files if DB logic fails
    // (Implement your specific rollback if loaUpload/poUpload exist)
    console.error("Update Error:", error);
    const msg =
      error instanceof Error ? error.message : "Internal Server Error";
    return internalServerError(res, msg);
  }
};

export default updatePurchaseOrderCtrl;
