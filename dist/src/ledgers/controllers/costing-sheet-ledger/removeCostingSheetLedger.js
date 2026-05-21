"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeCostingSheetLedger = void 0;
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const removeCostingSheetLedger = async (id) => {
    const itemKey = `tender_costing:item:${id}`;
    const data = await redisClient_1.default.hget(itemKey, "itemDescription");
    if (!data)
        return;
    const normalized = data.toLowerCase().trim();
    const pipeline = redisClient_1.default.pipeline();
    pipeline.del(itemKey);
    for (let i = 1; i <= normalized.length; i++) {
        const prefix = normalized.substring(0, i);
        pipeline.zrem(ledgerAccessKeys_1.default.TENDER_COSTING_SUGGESTION, `${prefix}:${id}`);
    }
    await pipeline.exec();
};
exports.removeCostingSheetLedger = removeCostingSheetLedger;
