"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const normalize = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();
const safeJSONParse = (value, fallback = []) => {
    try {
        return value ? JSON.parse(value) : fallback;
    }
    catch {
        return fallback;
    }
};
const getCostingSheetLedger = async (req, res) => {
    try {
        const query = normalize(String(req.query.data || ""));
        if (!query) {
            return res.json([]);
        }
        /* Prefix search */
        const results = await redisClient_1.default.zrangebylex(ledgerAccessKeys_1.default.TENDER_COSTING_SUGGESTION, `[${query}:`, `[${query}:\xff`);
        const ids = [...new Set(results.map((r) => r.split(":")[1]))];
        if (ids.length === 0) {
            return res.json([]);
        }
        const pipeline = redisClient_1.default.pipeline();
        ids.forEach((id) => {
            pipeline.hgetall(`tender_costing:item:${id}`);
        });
        const data = await pipeline.exec();
        if (!data) {
            return res.json([]);
        }
        const suggestions = data
            .map((item) => item[1])
            .filter((item) => item && typeof item === "object" && Object.keys(item).length > 0)
            .map((item) => ({
            ...item,
            requiredRawItems: safeJSONParse(item.requiredRawItems),
            makingCharges: safeJSONParse(item.makingCharges),
            inwardCarriage: safeJSONParse(item.inwardCarriage),
            freightCharges: safeJSONParse(item.freightCharges),
        }));
        return res.json(suggestions);
    }
    catch (error) {
        console.error("Redis suggestion error:", error);
        return res.json([]);
    }
};
exports.default = getCostingSheetLedger;
