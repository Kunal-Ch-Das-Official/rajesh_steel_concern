"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addNewRawMateialsLedger = void 0;
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const addNewRawMateialsLedger = async (data) => {
    const normalized = data.itemName.toLowerCase().trim();
    const itemKey = `raw_material:item:${data.id}`;
    const pipeline = redisClient_1.default.pipeline();
    /* Store full object */
    pipeline.hset(itemKey, {
        id: data.id,
        itemName: data.itemName,
        ratePerKg: data.ratePerKg.toString(),
        weightPerPcs: data.weightPerPcs.toString(),
        inwardCharge: data.inwardCharge.toString(),
    });
    /* Create prefix index */
    for (let i = 1; i <= normalized.length; i++) {
        const prefix = normalized.substring(0, i);
        pipeline.zadd(ledgerAccessKeys_1.default.RAW_MATERIALS_SUGGESTION, 0, `${prefix}:${data.id}`);
    }
    await pipeline.exec();
};
exports.addNewRawMateialsLedger = addNewRawMateialsLedger;
