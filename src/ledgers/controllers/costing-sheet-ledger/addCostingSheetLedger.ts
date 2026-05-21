// src/utils/redis/rawMaterialSuggestion.ts
import redis from "../../../redis/redisClient";
import {
  TypeFreightCharges,
  TypeMakingCharges,
} from "../../../types/general/TypeGeneral";
import ledgerAccessKeys from "../../ledgerAccessKeys";



export interface TypeRawCostingLedger {
  id: string;
  requiredRawItems: {
    id: string;
    itemName: string;
    ratePerKg: string;
    weightPerPcs: string;
    inwardCarriageCost: string;
    createdAt: string | Date;
    updatedAt: string | Date;
    isRemoved: boolean;
  }[];
  itemDescription: string;
  makingCharges: TypeMakingCharges[];
  salesPromotion: string;
  profitMargin: string;
  freightCharges: TypeFreightCharges[];
  gstCharges: string;
}

export const addCostingSheetLedger = async (data: TypeRawCostingLedger) => {
  const normalized = data.itemDescription.toLowerCase().trim();
  const itemKey = `tender_costing:item:${data.id}`;

  const pipeline = redis.pipeline();

  /* Store full object */
  pipeline.hset(itemKey, {
    id: data.id,

    requiredRawItems: JSON.stringify(data.requiredRawItems),
    itemDescription: data.itemDescription,
    makingCharges: JSON.stringify(data.makingCharges),
    salesPromotion: data.salesPromotion,
    profitMargin: data.profitMargin,
    freightCharges: JSON.stringify(data.freightCharges),
    gstCharges: data.gstCharges,
  });

  /* Create prefix index */
  for (let i = 1; i <= normalized.length; i++) {
    const prefix = normalized.substring(0, i);
    pipeline.zadd(ledgerAccessKeys.TENDER_COSTING_SUGGESTION, 0, `${prefix}:${data.id}`);
  }

  await pipeline.exec();
};
