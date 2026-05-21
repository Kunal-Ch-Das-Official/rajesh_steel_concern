"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getPurchaseOrderSuggestionLedger_1 = require("../../controllers/purchase-order/getPurchaseOrderSuggestionLedger");
const purchaseOrderLedgerRouter = (0, express_1.Router)();
purchaseOrderLedgerRouter.get("/purchase-order-ledger", getPurchaseOrderSuggestionLedger_1.getPurchaseOrderSuggestionLedger);
exports.default = purchaseOrderLedgerRouter;
