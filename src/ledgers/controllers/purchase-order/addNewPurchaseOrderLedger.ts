// src/utils/redis/addNewPurchaseOrderLedger.ts
import { Decimal } from "@prisma/client/runtime/client";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

export interface TypeCloudinaryResponse {
  publicId: string;
  accessUrl: string;
}

export interface TypePurchaseOrder {
  id: string;
  quantityType: "NOS" | "SET"
  orderingParty: string;
  PONumber: string;
  PODate: Date;
  zone: string | null;
  orderWeight: number | Decimal;

  extendedDp: string | null;

  inspectionAgency: string | null;

  orderValue: number | Decimal;
  paymentTerm: string | null;
  securityDeposit: number | null | Decimal;
  duePayment: number | null | Decimal;

  currentStatus: "PENDING" | "COMPLETED" | "CANCELLED" | string;
  orderDeliveryStatus: "PENDING" | "DELIVERED" | "IN_PROGRESS" | string;

  isCanceled: boolean;
  letterOfAcceptance: string | null;

  purchaseOrderDocs: TypeCloudinaryResponse;

  createdAt: Date;
  updatedAt: Date | null;

  tenderId: string;
  itemId: string | null;
}

export const addNewPurchaseOrderLedger = async (data: TypePurchaseOrder) => {
  const itemKey = `${ledgerAccessKeys.PURCHASE_ORDER_SUGGETION}:${data.id}`;

  const pipeline = redis.pipeline();

  /* Store full object */
  pipeline.hset(itemKey, {
    ...data,
    purchaseOrderDocs: JSON.stringify(data.purchaseOrderDocs),
  });

  /**
   * Fields to index for search
   */
  const searchableFields: string[] = [];

  if (data.orderingParty) searchableFields.push(data.orderingParty);
  if (data.zone) searchableFields.push(data.zone);
  if (data.inspectionAgency) searchableFields.push(data.inspectionAgency);
  if (data.PONumber) searchableFields.push(data.PONumber);

  /**
   * Create Prefix Index
   */
  for (const field of searchableFields) {
    const normalized = field.toLowerCase().trim();

    for (let i = 1; i <= normalized.length; i++) {
      const prefix = normalized.substring(0, i);

      pipeline.zadd(
        ledgerAccessKeys.PURCHASE_ORDER_SUGGETION,
        0,
        `${prefix}:${data.id}`,
      );
    }
  }

  await pipeline.exec();
};
