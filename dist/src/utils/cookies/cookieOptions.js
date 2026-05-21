"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.forgotCookieOptions = exports.rememberCookieOptions = void 0;
const envConfig_1 = __importDefault(require("../../config/envConfig"));
const isProduction = envConfig_1.default.NODE_ENV === "production";
// 1. Cookie Options #remember 30 days
exports.rememberCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    priority: "high", // High priority for client cookies
    domain: isProduction ? ".rajeshsteelconcern.com" : undefined,
    path: "/",
};
// 2. Forget cookie option #no remember
exports.forgotCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    domain: isProduction ? ".rajeshsteelconcern.com" : undefined,
    path: "/",
};
