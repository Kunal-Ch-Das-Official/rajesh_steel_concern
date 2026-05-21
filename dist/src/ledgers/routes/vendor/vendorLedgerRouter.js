"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getVendorSuggestionLedger_1 = require("../../controllers/vendor-ledger/getVendorSuggestionLedger");
const vendorLedgerRouter = (0, express_1.Router)();
vendorLedgerRouter.get("/vendor-ledger", getVendorSuggestionLedger_1.getVendorSuggestionLedger);
exports.default = vendorLedgerRouter;
