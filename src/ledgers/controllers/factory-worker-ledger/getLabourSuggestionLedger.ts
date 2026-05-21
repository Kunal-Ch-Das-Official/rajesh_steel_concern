// src/controllers/purchaseOrder/getLabourSuggestionLedger.ts
import { Request, Response } from "express";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

const normalize = (text: string) =>
  text.toLowerCase().replace(/\s+/g, " ").trim();

const getLabourSuggestionLedger = async (req: Request, res: Response) => {
  try {
    // 1. Get query from 'data' or 'q'
    const query = normalize(String(req.query.data || req.query.q || ""));

    if (!query) return res.json([]);

    // 2. Query the ZSET using Lexicographical range
    // [query means "start at exactly this string"
    // [query\xff means "end at the last possible string starting with this"
    // Inside getLabourSuggestionLedger.ts
    const results = await redis.zrangebylex(
      ledgerAccessKeys.LABOUR_SUGGESTION_INDEX,
      `[${query}:`, // Notice the colon! This ensures you get exact prefix matches
      `[${query}:\xff`,
      "LIMIT",
      0,
      10,
    );

    if (!results || results.length === 0) return res.json([]);

    // 3. Extract unique IDs
    // Assuming format "name:id" or "phone:id"
    const ids = Array.from(
      new Set(
        results.map((r) => {
          const parts = r.split(":");
          return parts[parts.length - 1]; // Get the ID after the last colon
        }),
      ),
    );

    // 4. Fetch Hash data using Pipeline
    const pipeline = redis.pipeline();
    ids.forEach((id) => {
      pipeline.hgetall(`${ledgerAccessKeys.LABOUR_SUGGESTION_INDEX}:${id}`);
    });

    const pipelineResults = await pipeline.exec();

    // 5. Parse and Format Data
    const suggestions = (pipelineResults || [])
      .map(([err, data]) => {
        // Redis returns {} for missing keys, not null
        if (err || !data || Object.keys(data).length === 0) return null;

        const record = data as any;
        return {
          ...record,
          id: record.id || "",
          labourName: record.labourName || "Unknown",
          phoneNumber: record.phoneNumber || "",
          dailyWage: record.dailyWage || "0",
          // CRITICAL: Convert Redis string "true" to Boolean true
          isFixedWage:
            record.isFixedWage === "true" || record.isFixedWage === "1",
        };
      })
      .filter(Boolean);

    return res.json(suggestions);
  } catch (error) {
    console.error("LABOUR SEARCH ERROR:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

export default getLabourSuggestionLedger;
