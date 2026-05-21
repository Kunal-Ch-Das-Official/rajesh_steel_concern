"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fileUploader_1 = __importDefault(require("../../middleware/multer/fileUploader"));
const newPurchaseOrderCtrl_1 = __importDefault(require("../../controllers/purchase-order/newPurchaseOrderCtrl"));
const getPurchaseOrderCtrl_1 = __importDefault(require("../../controllers/purchase-order/getPurchaseOrderCtrl"));
const updatePurchaseOrderCtrl_1 = __importDefault(require("../../controllers/purchase-order/updatePurchaseOrderCtrl"));
const delSinglePurchaseOrderPermtCtrl_1 = __importDefault(require("../../controllers/purchase-order/delSinglePurchaseOrderPermtCtrl"));
const createDispatchCtrl_1 = __importDefault(require("../../controllers/production-records/product-dispatch/createDispatchCtrl"));
const purchaseOrderRouter = (0, express_1.Router)();
purchaseOrderRouter.post("/upload-new/:tenderId", fileUploader_1.default.fields([
    { name: "purchase_order_docs", maxCount: 1 },
    { name: "letter_of_acceptance", maxCount: 1 },
]), newPurchaseOrderCtrl_1.default);
purchaseOrderRouter.get("/fetch", getPurchaseOrderCtrl_1.default);
purchaseOrderRouter.get("/fetch/:poId", getPurchaseOrderCtrl_1.default);
purchaseOrderRouter.patch("/update-order/:purchaseOrderId", fileUploader_1.default.fields([
    { name: "purchase_order_docs", maxCount: 1 },
    { name: "letter_of_acceptance", maxCount: 1 },
]), updatePurchaseOrderCtrl_1.default);
purchaseOrderRouter.delete("/temporary-remove/single/:orderId", delSinglePurchaseOrderPermtCtrl_1.default);
purchaseOrderRouter.post("/dispatch/:purchaseOrderId", fileUploader_1.default.array("files", 10), createDispatchCtrl_1.default);
exports.default = purchaseOrderRouter;
