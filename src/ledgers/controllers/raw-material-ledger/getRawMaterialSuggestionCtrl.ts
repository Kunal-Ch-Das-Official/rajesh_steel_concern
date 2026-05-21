import { Request, Response } from "express";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

const normalize = (text: string) =>
  text.toLowerCase().replace(/\s+/g, " ").trim();

const getRawMaterialSuggestionCtrl = async (req: Request, res: Response) => {
  try {
    const query = normalize(String(req.query.data || ""));

    if (!query) {
      return res.json([]);
    }

    // FIX 1: Change range boundaries.
    // We want everything starting with 'query' up to the next logical character.
    // Start with '[' (inclusive). Use '\xff' (highest possible byte) for the end.
    const results = await redis.zrangebylex(
      ledgerAccessKeys.RAW_MATERIALS_SUGGESTION,
      `[${query}`, // Removed the colon here
      `[${query}\xff`, // Removed the colon here
    );

    if (!results || results.length === 0) {
      return res.json([]);
    }

    // FIX 2: Extract IDs.
    // Assuming your set format is "normalized_name:id"
    const ids = [
      ...new Set(
        results.map((r) => {
          const parts = r.split(":");
          return parts[parts.length - 1]; // Get the last part as ID
        }),
      ),
    ];

    const pipeline = redis.pipeline();
    ids.forEach((id) => {
      pipeline.hgetall(`raw_material:item:${id}`);
    });

    const pipelineResults = await pipeline.exec();

    // ioredis exec returns [[err, val], [err, val]]
    const suggestions = pipelineResults
      ? pipelineResults
          .map(([err, item]) => {
            if (err) return null;
            return item;
          })
          .filter(
            (item): item is Record<string, any> =>
              !!item && Object.keys(item).length > 0,
          )
      : [];

    return res.json(suggestions);
  } catch (error) {
    console.error("Backend Suggestion Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

export default getRawMaterialSuggestionCtrl;
