"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addNewProductCatalogueLedger = void 0;
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const normalize = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();
const addNewProductCatalogueLedger = async (data) => {
    const normalized = normalize(data.itemName);
    const itemKey = `${ledgerAccessKeys_1.default.PRODUCT_CATALOGUE_SUGGESTION}:item:${data.id}`;
    const pipeline = redisClient_1.default.pipeline();
    pipeline.hset(itemKey, {
        id: data.id,
        itemName: data.itemName,
        itemDescription: data.itemDescription,
        itemMeasurement: data.itemMeasurement,
        itemWeight: data.itemWeight,
        itemPhoto: data.itemPhoto ? JSON.stringify(data.itemPhoto) : "",
    });
    for (let i = 1; i <= normalized.length; i++) {
        const prefix = normalized.substring(0, i);
        pipeline.zadd(ledgerAccessKeys_1.default.PRODUCT_CATALOGUE_SUGGESTION, 0, `${prefix}:${data.id}`);
    }
    await pipeline.exec();
};
exports.addNewProductCatalogueLedger = addNewProductCatalogueLedger;
