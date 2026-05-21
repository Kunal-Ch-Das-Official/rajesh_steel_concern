import { Request, Response } from "express";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";



const normalize = (text: string) =>
  text.toLowerCase().replace(/\s+/g, " ").trim();

const safeJSONParse = (value: any, fallback: any = []) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const getCostingSheetLedger = async (req: Request, res: Response) => {
  try {
    const query = normalize(String(req.query.data || ""));

    if (!query) {
      return res.json([]);
    }

    /* Prefix search */
    const results = await redis.zrangebylex(
      ledgerAccessKeys.TENDER_COSTING_SUGGESTION,
      `[${query}:`,
      `[${query}:\xff`,
    );

    const ids = [...new Set(results.map((r) => r.split(":")[1]))];

    if (ids.length === 0) {
      return res.json([]);
    }

    const pipeline = redis.pipeline();

    ids.forEach((id) => {
      pipeline.hgetall(`tender_costing:item:${id}`);
    });

    const data = await pipeline.exec();

    if (!data) {
      return res.json([]);
    }

    const suggestions = data
      .map((item) => item[1] as any)
      .filter(
        (item) =>
          item && typeof item === "object" && Object.keys(item).length > 0,
      )
      .map((item) => ({
        ...item,
        requiredRawItems: safeJSONParse(item.requiredRawItems),
        makingCharges: safeJSONParse(item.makingCharges),
        inwardCarriage: safeJSONParse(item.inwardCarriage),
        freightCharges: safeJSONParse(item.freightCharges),
      }));

    return res.json(suggestions);
  } catch (error) {
    console.error("Redis suggestion error:", error);
    return res.json([]);
  }
};

export default getCostingSheetLedger;
