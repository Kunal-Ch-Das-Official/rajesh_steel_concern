"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const normalize = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();
const getProductCatalogueSuggestionLedger = async (req, res) => {
    try {
        const query = normalize(String(req.query.data || ""));
        if (!query) {
            return res.json([]);
        }
        const results = await redisClient_1.default.zrangebylex(ledgerAccessKeys_1.default.PRODUCT_CATALOGUE_SUGGESTION, `[${query}:`, `[${query}:\xff`);
        const ids = [...new Set(results.map((r) => r.split(":")[1]))];
        if (ids.length === 0) {
            return res.json([]);
        }
        const pipeline = redisClient_1.default.pipeline();
        ids.forEach((id) => {
            pipeline.hgetall(`${ledgerAccessKeys_1.default.PRODUCT_CATALOGUE_SUGGESTION}:item:${id}`);
        });
        const data = await pipeline.exec();
        const suggestions = (data === null || data === void 0 ? void 0 : data.map((item) => item[1]).filter((item) => typeof item === "object" &&
            item !== null &&
            Object.keys(item).length > 0).map((item) => ({
            ...item,
            itemPhoto: item.itemPhoto ? JSON.parse(item.itemPhoto) : null,
        }))) || [];
        return res.json(suggestions);
    }
    catch (error) {
        console.error(error);
        return res.json([]);
    }
};
exports.default = getProductCatalogueSuggestionLedger;
