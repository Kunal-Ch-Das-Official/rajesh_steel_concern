"use strict";
// src/controllers/purchaseOrder/getPurchaseOrderSuggestionCtrl.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPurchaseOrderSuggestionLedger = void 0;
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const getPurchaseOrderSuggestionLedger = async (req, res) => {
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
        const prefixMatches = await redisClient_1.default.zrangebyscore(ledgerAccessKeys_1.default.PURCHASE_ORDER_SUGGETION, 0, 0);
        const matchedIds = new Set();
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
        const pipeline = redisClient_1.default.pipeline();
        ids.forEach((id) => {
            pipeline.hgetall(`${ledgerAccessKeys_1.default.PURCHASE_ORDER_SUGGETION}:${id}`);
        });
        const results = await pipeline.exec();
        const purchaseOrders = (results === null || results === void 0 ? void 0 : results.flatMap(([, data]) => {
            if (!data || typeof data !== "object")
                return [];
            const typedData = data;
            return [
                {
                    ...typedData,
                    purchaseOrderDocs: JSON.parse(typedData.purchaseOrderDocs || "{}"),
                },
            ];
        })) || [];
        res.json(purchaseOrders);
    }
    catch (error) {
        console.error(error);
        res
            .status(500)
            .json({ message: "Failed to fetch purchase order suggestions" });
    }
};
exports.getPurchaseOrderSuggestionLedger = getPurchaseOrderSuggestionLedger;
