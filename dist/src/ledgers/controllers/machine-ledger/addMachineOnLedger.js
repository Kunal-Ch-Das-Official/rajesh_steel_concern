"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addMachineOnLedger = void 0;
// src/utils/redis/rawMaterialSuggestion.ts
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const addMachineOnLedger = async (data) => {
    const normalized = data.machineName.toLowerCase().trim();
    const itemKey = `${ledgerAccessKeys_1.default.MACHINE_SUGGESTION_INDEX}:${data.id}`;
    const pipeline = redisClient_1.default.pipeline();
    // Store full object — key names match the interface
    pipeline.hset(itemKey, {
        id: data.id,
        machineName: data.machineName, // was `itemName`, now consistent
    });
    // Build prefix index for autocomplete via ZRANGEBYLEX.
    // Score is intentionally 0 so entries sort lexicographically.
    // Entry format: "<prefix>:<id>" — split on last ":" to recover the id.
    for (let i = 1; i <= normalized.length; i++) {
        const prefix = normalized.substring(0, i);
        pipeline.zadd(ledgerAccessKeys_1.default.MACHINE_SUGGESTION_INDEX, 0, `${prefix}:${data.id}`);
    }
    await pipeline.exec();
};
exports.addMachineOnLedger = addMachineOnLedger;
