"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const web_push_1 = __importDefault(require("web-push"));
const envConfig_1 = __importDefault(require("./envConfig"));
web_push_1.default.setVapidDetails(envConfig_1.default.VAPID_SUBJECT, envConfig_1.default.VAPID_PUBLIC_KEY, envConfig_1.default.VAPID_PRIVATE_KEY);
exports.default = web_push_1.default;
