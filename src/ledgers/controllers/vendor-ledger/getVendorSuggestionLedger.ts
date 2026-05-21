// src/controllers/purchaseOrder/getVendorSuggestionLedger.ts

import { Request, Response } from "express";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

export const getVendorSuggestionLedger = async (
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
     * 1. Fetch matches from Lexicographical Index
     */
    const matches = await redis.zrangebylex(
      ledgerAccessKeys.VENDOR_SUGGESTION_INDEX,
      `[${query}`,
      `[${query}\xff`,
      "LIMIT",
      0,
      10,
    );

    if (!matches.length) {
      return res.json([]);
    }

    /**
     * 2. Extract and Deduplicate IDs
     * If "John Doe:1" and "John:1" both match "jo", 
     * this Set ensures we only fetch ID "1" once.
     */
    const uniqueIds = Array.from(
      new Set(matches.map((entry) => entry.split(":")[1]))
    );

    /**
     * 3. Fetch data using unique IDs
     */
    const pipeline = redis.pipeline();

    uniqueIds.forEach((id) => {
      pipeline.hgetall(`${ledgerAccessKeys.VENDOR_SUGGESTION_INDEX}:${id}`);
    });

    const results = await pipeline.exec();

    if (!results) return res.json([]);

    const vendorDetails = results
      .map(([, data]) => {
        // results is an array of [error, result]
        if (!data || !Object.keys(data).length) return null;

        const record = data as Record<string, string>;

        return {
          ...record,
          // Convert Redis strings back to proper types
          isEmailVerified: record.isEmailVerified === "true",
          vendorDetails: record.vendorDetails
            ? JSON.parse(record.vendorDetails)
            : {},
        };
      })
      .filter(Boolean);

    res.json(vendorDetails);
  } catch (error) {
    console.error("Vendor suggestion error:", error);
    res.status(500).json({
      message: "Failed to fetch vendor suggestions",
    });
  }
};