// src/utils/redis/rawMaterialSuggestion.ts
import { Decimal } from "@prisma/client/runtime/client";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

interface RawMaterialRedisData {
  id: string;
  itemName: string;
  ratePerKg: number | Decimal;
  weightPerPcs: number | Decimal;
  inwardCharge: number | Decimal;
}

export const addNewRawMateialsLedger = async (data: RawMaterialRedisData) => {
  const normalized = data.itemName.toLowerCase().trim();
  const itemKey = `raw_material:item:${data.id}`;

  const pipeline = redis.pipeline();

  /* Store full object */
  pipeline.hset(itemKey, {
    id: data.id,
    itemName: data.itemName,
    ratePerKg: data.ratePerKg.toString(),
    weightPerPcs: data.weightPerPcs.toString(),
    inwardCharge: data.inwardCharge.toString(),
  });

  /* Create prefix index */
  for (let i = 1; i <= normalized.length; i++) {
    const prefix = normalized.substring(0, i);
    pipeline.zadd(
      ledgerAccessKeys.RAW_MATERIALS_SUGGESTION,
      0,
      `${prefix}:${data.id}`,
    );
  }

  await pipeline.exec();
};
