import { Request, Response } from "express";
import { Prisma, purchase_orders } from "@prisma/client";
import { v4 as uuid } from "uuid";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import unprocessableRes from "../../utils/responses/client-error/unprocessableRes";
import { CloudUploadResult } from "../../types/prisma-extend/TypePrismaExtend";
import cloudUploader from "../../helper/asset-handler/cloudUploader";
import {
  addNewPurchaseOrderLedger,
  TypePurchaseOrder,
} from "../../ledgers/controllers/purchase-order/addNewPurchaseOrderLedger";
import { TypeCloudinaryResponse } from "../../ledgers/controllers/product-catalogue/addNewProductCatalogueLedger";
import createdRes from "../../utils/responses/success-res/createdRes";

/**
 * Expected multer file shapes
 */
interface MulterFiles {
  letter_of_acceptance?: Express.Multer.File[];
  purchase_order_docs?: Express.Multer.File[];
}

/**
 * Interface for the Request Body
 * Note: deliveryTimeline and consigneeIds arrive as strings via FormData
 */
interface PurchaseOrderRequestBody {
  deliveryTimeline?: string; // JSON string from frontend
  consigneeIds?: string; // JSON string from frontend
  orderingParty?: string;
  PONumber?: string;
  PODate?: string | Date;
  orderWeight?: string | number;
  inspectionAgency?: string;
  orderValue?: string | number;
  paymentTerm?: string;
  securityDeposit?: string | number;
  itemId?: string;
}

/* ---------- Utility parsers / validators ---------- */

const parseDateOrThrow = (val: unknown, fieldName: string): Date => {
  const d = val instanceof Date ? val : new Date(String(val));
  if (!d || Number.isNaN(d.getTime())) {
    throw new Error(`${fieldName} is not a valid date`);
  }
  return d;
};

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

const assertNonEmptyString = (val: unknown, fieldName: string): string => {
  const s = String(val ?? "").trim();
  if (!s) throw new Error(`${fieldName} is required`);
  return s;
};

/* ---------- Controller ---------- */

const newPurchaseOrderCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { tenderId } = req.params as { tenderId?: string };

  try {
    const body = req.body as PurchaseOrderRequestBody;

    // 1. Validate Tender
    if (!tenderId) return unprocessableRes(res, "Tender ID is missing.");
    const isTenderExist = await prisma.tender_documents.findUnique({
      where: { id: tenderId },
    });
    if (!isTenderExist) return notFoundRes(res, "Invalid tender credentials.");

    // 2. Handle Files
    const files = (req.files as MulterFiles) || {};
    const loaFile = files.letter_of_acceptance?.[0] ?? null;
    const poFile = files.purchase_order_docs?.[0] ?? null;

    if (loaFile && poFile)
      return badRequestRes(res, "Upload either LOA or PO docs, not both.");
    if (!body.itemId)
      return unprocessableRes(res, "Ordered item (itemId) is required.");

    // 3. Parse JSON strings from FormData (Timeline & Consignee IDs)
    let parsedTimeline = [];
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
        parsedConsigneeIds = [];
      }
    }

    // 4. Cloud Uploads
    let uploadLoa: CloudUploadResult | null = null;
    let uploadPo: CloudUploadResult | null = null;

    if (loaFile) {
      uploadLoa = (await cloudUploader(
        loaFile,
        "loa-documents",
      )) as CloudUploadResult;
    } else if (poFile) {
      uploadPo = (await cloudUploader(
        poFile,
        "po-documents",
      )) as CloudUploadResult;
    }

    // 5. Prepare Prisma Payload
    const orderValueDec = parseDecimalOrThrow(body.orderValue, "orderValue");

    const payload: Prisma.purchase_ordersUncheckedCreateInput = {
      id: uuid(),
      tenderId: tenderId,
      itemId: body.itemId,
      orderingParty: assertNonEmptyString(body.orderingParty, "orderingParty"),
      PONumber: assertNonEmptyString(body.PONumber, "PONumber"),
      PODate: parseDateOrThrow(body.PODate, "PODate"),
      orderWeight: parseDecimalOrThrow(body.orderWeight, "orderWeight"),
      inspectionAgency: body.inspectionAgency || null,
      orderValue: orderValueDec,
      paymentTerm: assertNonEmptyString(body.paymentTerm, "paymentTerm"),
      securityDeposit: body.securityDeposit
        ? parseDecimalOrThrow(body.securityDeposit, "securityDeposit")
        : null,
      duePayment: orderValueDec,
      currentStatus: "PENDING",
      orderDeliveryStatus: "PENDING",
      letterOfAcceptance: uploadLoa as any,
      purchaseOrderDocs: uploadPo as any,
      // Store the distribution details in the JSON column
      deliveryTimelineDetails: parsedTimeline as any,
      updatedAt: null,
    };

    // 6. Execute Transaction
    const created = await prisma.$transaction(async (tx) => {
      return await tx.purchase_orders.create({
        data: {
          ...payload,
          consigneeRel:
            parsedConsigneeIds.length > 0
              ? { connect: parsedConsigneeIds.map((id) => ({ id })) }
              : undefined,
        },
        include: { itemRelation: true },
      });
    });

    // 7. Sync with Ledger
    const ledgerPayload: TypePurchaseOrder = {
      ...created,
      orderValue: created.orderValue.toNumber(),
      securityDeposit: created.securityDeposit
        ? created.securityDeposit.toNumber()
        : null,
      duePayment: created.duePayment ? created.duePayment.toNumber() : 0,
      orderWeight: created.orderWeight.toNumber(),
      letterOfAcceptance: JSON.stringify(created.letterOfAcceptance),
      purchaseOrderDocs:
        created.purchaseOrderDocs as unknown as TypeCloudinaryResponse,
      extendedDp: JSON.stringify(created.extendedDp),
    } as unknown as TypePurchaseOrder;

    await addNewPurchaseOrderLedger(ledgerPayload);

    return createdRes(res, "Purchase order registered successfully.");
  } catch (err: unknown) {
    console.error("Critical PO Error:", err);
    const msg = err instanceof Error ? err.message : "Internal Server Error";
    return badRequestRes(res, msg);
  }
};

export default newPurchaseOrderCtrl;
