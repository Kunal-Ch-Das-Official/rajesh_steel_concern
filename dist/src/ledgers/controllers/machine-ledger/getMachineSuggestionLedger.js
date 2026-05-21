"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const normalize = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();
const getMachineSuggestionLedger = async (req, res) => {
    try {
        // 1. Check BOTH 'q' and 'data' just to be safe
        const query = normalize(String(req.query.data || req.query.q || ""));
        if (!query)
            return res.json([]);
        // 2. Query the ZSET.
        // We use [query and [query\xff to get everything starting with those letters.
        const results = await redisClient_1.default.zrangebylex(ledgerAccessKeys_1.default.MACHINE_SUGGESTION_INDEX, `[${query}`, `[${query}\xff`, "LIMIT", 0, 10);
        if (!results || results.length === 0)
            return res.json([]);
        // 3. Extract IDs.
        // If your redis entry is "lathe machine:123", this gets "123"
        const ids = Array.from(new Set(results.map((r) => {
            const parts = r.split(":");
            return parts[parts.length - 1];
        })));
        // 4. Use Pipeline to get the HASH data for each ID
        const pipeline = redisClient_1.default.pipeline();
        ids.forEach((id) => {
            // CRITICAL: Ensure this key matches your "Save/Set" logic
            pipeline.hgetall(`${ledgerAccessKeys_1.default.MACHINE_SUGGESTION_INDEX}:${id}`);
        });
        const pipelineResults = await pipeline.exec();
        // 5. Correctly parse Pipeline results
        // ioredis returns [[err, result], [err, result]]
        const suggestions = (pipelineResults || [])
            .map(([err, data]) => {
            if (err || !data || Object.keys(data).length === 0)
                return null;
            return data;
        })
            .filter(Boolean);
        return res.json(suggestions);
    }
    catch (error) {
        console.error("REDIS ERROR:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.default = getMachineSuggestionLedger;
