"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getProductCatalogueSuggestionLedger_1 = __importDefault(require("../../controllers/product-catalogue/getProductCatalogueSuggestionLedger"));
const productCatalogueLedgerRouter = (0, express_1.Router)();
productCatalogueLedgerRouter.get("/product-catalogue-ledger", getProductCatalogueSuggestionLedger_1.default);
exports.default = productCatalogueLedgerRouter;
