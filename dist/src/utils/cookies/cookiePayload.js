"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const envConfig_1 = __importDefault(require("../../config/envConfig"));
const cookiePayload = (payload) => {
    const token = jsonwebtoken_1.default.sign(payload, envConfig_1.default.JWT_SECRET, { expiresIn: "3d" });
    jsonwebtoken_1.default.verify(token, envConfig_1.default.JWT_SECRET, (err, decoded) => {
        if (err) {
            console.error("JWT Error:", err.message);
        }
        else {
            console.log("Decoded payload:", decoded);
        }
    });
};
exports.default = cookiePayload;
