// src/utils/redis/addNewVendorLedger.ts

import redis from "../../../redis/redisClient";
import { TypeUserEntry } from "../../../types/type-files/TypeUserEntry";
import ledgerAccessKeys from "../../ledgerAccessKeys";

export const addNewVendorLedger = async (data: TypeUserEntry) => {
  try {
    /**
     * Validation
     */
    if (!data) return;

    if (!data.id) {
      throw new Error("Vendor ledger creation failed: id is required");
    }

    if (data.role !== "VENDOR") {
      return; // Skip storing if not vendor
    }

    const itemKey = `${ledgerAccessKeys.VENDOR_SUGGESTION_INDEX}:${data.id}`;

    const pipeline = redis.pipeline();

    /**
     * Store main object
     */
    pipeline.hset(itemKey, {
      id: data.id,
      userName: data.userName,
      fullName: data.fullName,
      emailId: data.emailId,
      role: data.role,
      directorResponse: data.directorResponse,
      respondBy: data.respondBy,
      respondAt: data.respondAt
    });

    /**
     * Fields used for search
     */
    const searchableFields: string[] = [];

    if (data.userName) searchableFields.push(data.userName);
    if (data.fullName) searchableFields.push(data.fullName);
    if (data.emailId) searchableFields.push(data.emailId);

    /**
     * Prefix Index Creation
     */
    for (const field of searchableFields) {
      const normalized = field.toLowerCase().trim();

      if (!normalized) continue;

      for (let i = 1; i <= normalized.length; i++) {
        const prefix = normalized.substring(0, i);

        pipeline.zadd(
          ledgerAccessKeys.VENDOR_SUGGESTION_INDEX,
          0,
          `${prefix}:${data.id}`,
        );
      }
    }

    await pipeline.exec();
  } catch (error) {
    console.error("Vendor ledger redis error:", error);
  }
};
