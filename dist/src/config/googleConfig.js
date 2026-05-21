"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.oauth2client = void 0;
const googleapis_1 = require("googleapis");
const envConfig_1 = __importDefault(require("./envConfig"));
// Create config
exports.oauth2client = new googleapis_1.google.auth.OAuth2(envConfig_1.default.GOOGLE_AUTH_CLIENT_ID, envConfig_1.default.GOOGLE_AUTH_CLIENT_SECRET, "postmessage");
