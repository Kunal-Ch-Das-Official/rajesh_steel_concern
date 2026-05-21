// src/utils/redis/rawMaterialSuggestion.ts
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

interface TypeLabourLedger {
  id: string;
  labourName: string;
  phoneNumber: string;
  dailyWage: string;
  isFixedWage: boolean;
}

// src/utils/redis/rawMaterialSuggestion.ts
export const addNewWorkerOnLedger = async (data: TypeLabourLedger) => {
  const normalized = data.labourName.toLowerCase().trim();
  const itemKey = `${ledgerAccessKeys.LABOUR_SUGGESTION_INDEX}:${data.id}`;

  const pipeline = redis.pipeline();

  // 1. Store the full data object
  pipeline.hset(itemKey, {
    id: data.id,
    labourName: data.labourName,
    phoneNumber: data.phoneNumber,
    dailyWage: data.dailyWage,
    isFixedWage: String(data.isFixedWage), // Ensure this is a string for Redis
  });

  // 2. Build the index
  for (let i = 1; i <= normalized.length; i++) {
    const prefix = normalized.substring(0, i);
    pipeline.zadd(
      ledgerAccessKeys.LABOUR_SUGGESTION_INDEX, // FIX: Changed from MACHINE to LABOUR
      0,
      `${prefix}:${data.id}`,
    );
  }

  await pipeline.exec();
};
