import { Decimal } from "@prisma/client/runtime/client";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

export interface TypeCloudinaryResponse {
  publicId: string;
  accessUrl: string;
}

export interface TypeProductCatalogue {
  id: string;
  itemName: string;
  itemDescription: string;
  itemMeasurement: string;
  itemWeight: number | Decimal;
  itemPhoto: TypeCloudinaryResponse
}

const normalize = (text: string) =>
  text.toLowerCase().replace(/\s+/g, " ").trim();

export const addNewProductCatalogueLedger = async (
  data: TypeProductCatalogue,
) => {
  const normalized = normalize(data.itemName);

  const itemKey = `${ledgerAccessKeys.PRODUCT_CATALOGUE_SUGGESTION}:item:${data.id}`;

  const pipeline = redis.pipeline();

  pipeline.hset(itemKey, {
    id: data.id,
    itemName: data.itemName,
    itemDescription: data.itemDescription,
    itemMeasurement: data.itemMeasurement,
    itemWeight: data.itemWeight,
    itemPhoto: data.itemPhoto ? JSON.stringify(data.itemPhoto) : "",
  });

  for (let i = 1; i <= normalized.length; i++) {
    const prefix = normalized.substring(0, i);

    pipeline.zadd(
      ledgerAccessKeys.PRODUCT_CATALOGUE_SUGGESTION,
      0,
      `${prefix}:${data.id}`,
    );
  }

  await pipeline.exec();
};
