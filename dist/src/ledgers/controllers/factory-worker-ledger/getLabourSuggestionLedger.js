"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const normalize = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();
const getLabourSuggestionLedger = async (req, res) => {
    try {
        // 1. Get query from 'data' or 'q'
        const query = normalize(String(req.query.data || req.query.q || ""));
        if (!query)
            return res.json([]);
        // 2. Query the ZSET using Lexicographical range
        // [query means "start at exactly this string"
        // [query\xff means "end at the last possible string starting with this"
        // Inside getLabourSuggestionLedger.ts
        const results = await redisClient_1.default.zrangebylex(ledgerAccessKeys_1.default.LABOUR_SUGGESTION_INDEX, `[${query}:`, // Notice the colon! This ensures you get exact prefix matches
        `[${query}:\xff`, "LIMIT", 0, 10);
        if (!results || results.length === 0)
            return res.json([]);
        // 3. Extract unique IDs
        // Assuming format "name:id" or "phone:id"
        const ids = Array.from(new Set(results.map((r) => {
            const parts = r.split(":");
            return parts[parts.length - 1]; // Get the ID after the last colon
        })));
        // 4. Fetch Hash data using Pipeline
        const pipeline = redisClient_1.default.pipeline();
        ids.forEach((id) => {
            pipeline.hgetall(`${ledgerAccessKeys_1.default.LABOUR_SUGGESTION_INDEX}:${id}`);
        });
        const pipelineResults = await pipeline.exec();
        // 5. Parse and Format Data
        const suggestions = (pipelineResults || [])
            .map(([err, data]) => {
            // Redis returns {} for missing keys, not null
            if (err || !data || Object.keys(data).length === 0)
                return null;
            const record = data;
            return {
                ...record,
                id: record.id || "",
                labourName: record.labourName || "Unknown",
                phoneNumber: record.phoneNumber || "",
                dailyWage: record.dailyWage || "0",
                // CRITICAL: Convert Redis string "true" to Boolean true
                isFixedWage: record.isFixedWage === "true" || record.isFixedWage === "1",
            };
        })
            .filter(Boolean);
        return res.json(suggestions);
    }
    catch (error) {
        console.error("LABOUR SEARCH ERROR:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.default = getLabourSuggestionLedger;
