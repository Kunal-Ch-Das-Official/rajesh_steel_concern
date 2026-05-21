"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const addNewPurchaseRecordsCtrl_1 = __importDefault(require("../../controllers/purchase-raw-goods/addNewPurchaseRecordsCtrl"));
const fetchPurchaseRecordsCtrl_1 = __importDefault(require("../../controllers/purchase-raw-goods/fetchPurchaseRecordsCtrl"));
const purchaseSingleRawGoodsRecordCtrl_1 = __importDefault(require("../../controllers/purchase-raw-goods/purchaseSingleRawGoodsRecordCtrl"));
const fetchRawGoodsPurchaseByProductionCtrl_1 = __importDefault(require("../../controllers/purchase-raw-goods/fetchRawGoodsPurchaseByProductionCtrl"));
const purchaseRawGoodsLaterCtrl_1 = __importDefault(require("../../controllers/purchase-raw-goods/purchaseRawGoodsLaterCtrl"));
const purchaseRawGoodsRouter = (0, express_1.Router)();
purchaseRawGoodsRouter.post("/entry-purchase-record/:purchaseOrderId", addNewPurchaseRecordsCtrl_1.default);
purchaseRawGoodsRouter.get("/fetch-purchase-record", fetchPurchaseRecordsCtrl_1.default);
purchaseRawGoodsRouter.get("/fetch-purchase-record/:purchaseRecordId", fetchPurchaseRecordsCtrl_1.default);
purchaseRawGoodsRouter.post("/entry-single-purchase-record", purchaseSingleRawGoodsRecordCtrl_1.default);
purchaseRawGoodsRouter.post("/purchase-single-purchase-record-later", purchaseRawGoodsLaterCtrl_1.default);
purchaseRawGoodsRouter.get("/fetch-raw-good-purchase-record/:productionRecordId", fetchRawGoodsPurchaseByProductionCtrl_1.default);
exports.default = purchaseRawGoodsRouter;
