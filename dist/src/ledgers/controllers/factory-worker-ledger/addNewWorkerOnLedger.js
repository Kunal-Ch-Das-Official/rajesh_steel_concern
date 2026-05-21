"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addNewWorkerOnLedger = void 0;
// src/utils/redis/rawMaterialSuggestion.ts
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
// src/utils/redis/rawMaterialSuggestion.ts
const addNewWorkerOnLedger = async (data) => {
    const normalized = data.labourName.toLowerCase().trim();
    const itemKey = `${ledgerAccessKeys_1.default.LABOUR_SUGGESTION_INDEX}:${data.id}`;
    const pipeline = redisClient_1.default.pipeline();
    // 1. Store the full data object
    pipeline.hset(itemKey, {
        id: data.id,
        labourName: data.labourName,
        phoneNumber: data.phoneNumber,
        dailyWage: data.dailyWage,
        isFixedWage: String(data.isFixedWage), // Ensure this is a string for Redis
    });
    // 2. Build the index
    for (let i = 1; i <= normalized.length; i++) {
        const prefix = normalized.substring(0, i);
        pipeline.zadd(ledgerAccessKeys_1.default.LABOUR_SUGGESTION_INDEX, // FIX: Changed from MACHINE to LABOUR
        0, `${prefix}:${data.id}`);
    }
    await pipeline.exec();
};
exports.addNewWorkerOnLedger = addNewWorkerOnLedger;
