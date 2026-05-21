// src/utils/redis/rawMaterialSuggestion.ts
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

interface TypeMachineLedger {
  id: string;
  machineName: string;
}

export const addMachineOnLedger = async (data: TypeMachineLedger) => {
  const normalized = data.machineName.toLowerCase().trim();
  const itemKey = `${ledgerAccessKeys.MACHINE_SUGGESTION_INDEX}:${data.id}`;

  const pipeline = redis.pipeline();

  // Store full object — key names match the interface
  pipeline.hset(itemKey, {
    id: data.id,
    machineName: data.machineName, // was `itemName`, now consistent
  });

  // Build prefix index for autocomplete via ZRANGEBYLEX.
  // Score is intentionally 0 so entries sort lexicographically.
  // Entry format: "<prefix>:<id>" — split on last ":" to recover the id.
  for (let i = 1; i <= normalized.length; i++) {
    const prefix = normalized.substring(0, i);
    pipeline.zadd(
      ledgerAccessKeys.MACHINE_SUGGESTION_INDEX,
      0,
      `${prefix}:${data.id}`,
    );
  }

  await pipeline.exec();
};
