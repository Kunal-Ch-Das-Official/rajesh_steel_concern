import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

export const removeCostingSheetLedger = async (id: string) => {
  const itemKey = `tender_costing:item:${id}`;

  const data = await redis.hget(itemKey, "itemDescription");
  if (!data) return;

  const normalized = data.toLowerCase().trim();

  const pipeline = redis.pipeline();

  pipeline.del(itemKey);

  for (let i = 1; i <= normalized.length; i++) {
    const prefix = normalized.substring(0, i);
    pipeline.zrem(
      ledgerAccessKeys.TENDER_COSTING_SUGGESTION,
      `${prefix}:${id}`,
    );
  }

  await pipeline.exec();
};
