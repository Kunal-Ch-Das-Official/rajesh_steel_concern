"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getRawMaterialSuggestionCtrl_1 = __importDefault(require("../../controllers/raw-material-ledger/getRawMaterialSuggestionCtrl"));
const rawMaterialLedgerRouter = (0, express_1.Router)();
rawMaterialLedgerRouter.get("/raw-material-ledger", getRawMaterialSuggestionCtrl_1.default);
exports.default = rawMaterialLedgerRouter;
