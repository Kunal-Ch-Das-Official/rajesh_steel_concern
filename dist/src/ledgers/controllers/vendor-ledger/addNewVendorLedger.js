"use strict";
// src/utils/redis/addNewVendorLedger.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addNewVendorLedger = void 0;
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const addNewVendorLedger = async (data) => {
    try {
        /**
         * Validation
         */
        if (!data)
            return;
        if (!data.id) {
            throw new Error("Vendor ledger creation failed: id is required");
        }
        if (data.role !== "VENDOR") {
            return; // Skip storing if not vendor
        }
        const itemKey = `${ledgerAccessKeys_1.default.VENDOR_SUGGESTION_INDEX}:${data.id}`;
        const pipeline = redisClient_1.default.pipeline();
        /**
         * Store main object
         */
        pipeline.hset(itemKey, {
            id: data.id,
            userName: data.userName,
            fullName: data.fullName,
            emailId: data.emailId,
            role: data.role,
            directorResponse: data.directorResponse,
            respondBy: data.respondBy,
            respondAt: data.respondAt
        });
        /**
         * Fields used for search
         */
        const searchableFields = [];
        if (data.userName)
            searchableFields.push(data.userName);
        if (data.fullName)
            searchableFields.push(data.fullName);
        if (data.emailId)
            searchableFields.push(data.emailId);
        /**
         * Prefix Index Creation
         */
        for (const field of searchableFields) {
            const normalized = field.toLowerCase().trim();
            if (!normalized)
                continue;
            for (let i = 1; i <= normalized.length; i++) {
                const prefix = normalized.substring(0, i);
                pipeline.zadd(ledgerAccessKeys_1.default.VENDOR_SUGGESTION_INDEX, 0, `${prefix}:${data.id}`);
            }
        }
        await pipeline.exec();
    }
    catch (error) {
        console.error("Vendor ledger redis error:", error);
    }
};
exports.addNewVendorLedger = addNewVendorLedger;
