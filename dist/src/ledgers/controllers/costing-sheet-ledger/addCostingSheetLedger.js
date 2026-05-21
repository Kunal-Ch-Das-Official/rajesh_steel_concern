"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addCostingSheetLedger = void 0;
// src/utils/redis/rawMaterialSuggestion.ts
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const addCostingSheetLedger = async (data) => {
    const normalized = data.itemDescription.toLowerCase().trim();
    const itemKey = `tender_costing:item:${data.id}`;
    const pipeline = redisClient_1.default.pipeline();
    /* Store full object */
    pipeline.hset(itemKey, {
        id: data.id,
        requiredRawItems: JSON.stringify(data.requiredRawItems),
        itemDescription: data.itemDescription,
        makingCharges: JSON.stringify(data.makingCharges),
        salesPromotion: data.salesPromotion,
        profitMargin: data.profitMargin,
        freightCharges: JSON.stringify(data.freightCharges),
        gstCharges: data.gstCharges,
    });
    /* Create prefix index */
    for (let i = 1; i <= normalized.length; i++) {
        const prefix = normalized.substring(0, i);
        pipeline.zadd(ledgerAccessKeys_1.default.TENDER_COSTING_SUGGESTION, 0, `${prefix}:${data.id}`);
    }
    await pipeline.exec();
};
exports.addCostingSheetLedger = addCostingSheetLedger;
