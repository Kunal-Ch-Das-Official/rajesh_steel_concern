"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getCostingSheetLedger_1 = __importDefault(require("../../controllers/costing-sheet-ledger/getCostingSheetLedger"));
const rawCostingSheetLedgerRouter = (0, express_1.Router)();
rawCostingSheetLedgerRouter.get("/raw-costing-ledger", getCostingSheetLedger_1.default);
exports.default = rawCostingSheetLedgerRouter;
