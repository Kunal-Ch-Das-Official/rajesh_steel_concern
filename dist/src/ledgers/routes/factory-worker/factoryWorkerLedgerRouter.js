"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getLabourSuggestionLedger_1 = __importDefault(require("../../controllers/factory-worker-ledger/getLabourSuggestionLedger"));
const factoryWorkerLedgerRouter = (0, express_1.Router)();
factoryWorkerLedgerRouter.get("/factory-worker", getLabourSuggestionLedger_1.default);
exports.default = factoryWorkerLedgerRouter;
