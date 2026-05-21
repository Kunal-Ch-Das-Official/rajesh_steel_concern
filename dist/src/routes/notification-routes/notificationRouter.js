"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fetchCostingNotificationCtrl_1 = __importDefault(require("../../controllers/notifications/costing-notifications/fetchCostingNotificationCtrl"));
const roleAccessVerifier_1 = __importDefault(require("../../middleware/role-validator/roleAccessVerifier"));
const notificationRouter = (0, express_1.Router)();
notificationRouter.get("/costing-notifications", (0, roleAccessVerifier_1.default)("EMPLOYEE", "DIRECTOR", "USER", "HUMAN_RESOURCE", "VENDOR"), fetchCostingNotificationCtrl_1.default);
exports.default = notificationRouter;
