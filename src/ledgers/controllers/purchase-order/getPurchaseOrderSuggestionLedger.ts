// src/controllers/purchaseOrder/getPurchaseOrderSuggestionCtrl.ts

import { Request, Response } from "express";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

export const getPurchaseOrderSuggestionLedger = async (
  req: Request,
  res: Response,
) => {
  try {
    const query = String(req.query.q || "")
      .toLowerCase()
      .trim();

    if (!query) {
      return res.json([]);
    }

    /**
     * Find matching prefix ids
     */
    const prefixMatches = await redis.zrangebyscore(
      ledgerAccessKeys.PURCHASE_ORDER_SUGGETION,
      0,
      0,
    );

    const matchedIds = new Set<string>();

    for (const entry of prefixMatches) {
      const [prefix, id] = entry.split(":");

      if (prefix.startsWith(query)) {
        matchedIds.add(id);
      }
    }

    const ids = Array.from(matchedIds).slice(0, 10);

    if (!ids.length) {
      return res.json([]);
    }

    /**
     * Fetch purchase orders
     */
    const pipeline = redis.pipeline();

    ids.forEach((id) => {
      pipeline.hgetall(`${ledgerAccessKeys.PURCHASE_ORDER_SUGGETION}:${id}`);
    });

    const results = await pipeline.exec();

    const purchaseOrders =
      results?.flatMap(([, data]) => {
        if (!data || typeof data !== "object") return [];

        const typedData = data as Record<string, string>;

        return [
          {
            ...typedData,
            purchaseOrderDocs: JSON.parse(typedData.purchaseOrderDocs || "{}"),
          },
        ];
      }) || [];

    res.json(purchaseOrders);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Failed to fetch purchase order suggestions" });
  }
};
