import { Request, Response } from "express";
import redis from "../../../redis/redisClient";
import ledgerAccessKeys from "../../ledgerAccessKeys";

const normalize = (text: string) =>
  text.toLowerCase().replace(/\s+/g, " ").trim();

const getProductCatalogueSuggestionLedger = async (
  req: Request,
  res: Response,
) => {
  try {
    const query = normalize(String(req.query.data || ""));

    if (!query) {
      return res.json([]);
    }

    const results = await redis.zrangebylex(
      ledgerAccessKeys.PRODUCT_CATALOGUE_SUGGESTION,
      `[${query}:`,
      `[${query}:\xff`,
    );

    const ids = [...new Set(results.map((r) => r.split(":")[1]))];

    if (ids.length === 0) {
      return res.json([]);
    }

    const pipeline = redis.pipeline();

    ids.forEach((id) => {
      pipeline.hgetall(
        `${ledgerAccessKeys.PRODUCT_CATALOGUE_SUGGESTION}:item:${id}`,
      );
    });

    const data = await pipeline.exec();

    const suggestions =
      data
        ?.map((item) => item[1])
        .filter(
          (item) =>
            typeof item === "object" &&
            item !== null &&
            Object.keys(item).length > 0,
        )
        .map((item: any) => ({
          ...item,
          itemPhoto: item.itemPhoto ? JSON.parse(item.itemPhoto) : null,
        })) || [];

    return res.json(suggestions);
  } catch (error) {
    console.error(error);
    return res.json([]);
  }
};

export default getProductCatalogueSuggestionLedger;
