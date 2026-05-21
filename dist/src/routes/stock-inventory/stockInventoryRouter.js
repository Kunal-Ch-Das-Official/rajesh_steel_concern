"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const updateProcessStock_1 = __importDefault(require("../../controllers/production-records/stocks/updateProcessStock"));
const stockInventoryRouter = (0, express_1.Router)();
stockInventoryRouter.put("/quantity-achieved/proccess/:productionProcessId", updateProcessStock_1.default);
exports.default = stockInventoryRouter;
