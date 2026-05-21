"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addNewPurchaseOrderLedger = void 0;
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const ledgerAccessKeys_1 = __importDefault(require("../../ledgerAccessKeys"));
const addNewPurchaseOrderLedger = async (data) => {
    const itemKey = `${ledgerAccessKeys_1.default.PURCHASE_ORDER_SUGGETION}:${data.id}`;
    const pipeline = redisClient_1.default.pipeline();
    /* Store full object */
    pipeline.hset(itemKey, {
        ...data,
        purchaseOrderDocs: JSON.stringify(data.purchaseOrderDocs),
    });
    /**
     * Fields to index for search
     */
    const searchableFields = [];
    if (data.orderingParty)
        searchableFields.push(data.orderingParty);
    if (data.zone)
        searchableFields.push(data.zone);
    if (data.inspectionAgency)
        searchableFields.push(data.inspectionAgency);
    if (data.PONumber)
        searchableFields.push(data.PONumber);
    /**
     * Create Prefix Index
     */
    for (const field of searchableFields) {
        const normalized = field.toLowerCase().trim();
        for (let i = 1; i <= normalized.length; i++) {
            const prefix = normalized.substring(0, i);
            pipeline.zadd(ledgerAccessKeys_1.default.PURCHASE_ORDER_SUGGETION, 0, `${prefix}:${data.id}`);
        }
    }
    await pipeline.exec();
};
exports.addNewPurchaseOrderLedger = addNewPurchaseOrderLedger;
