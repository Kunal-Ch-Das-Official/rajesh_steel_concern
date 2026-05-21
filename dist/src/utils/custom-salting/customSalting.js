"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt_1 = __importDefault(require("bcrypt"));
const customSalting = async (params) => {
    const salt = await bcrypt_1.default.genSalt(15);
    const saltedPassword = await bcrypt_1.default.hash(params, salt);
    return saltedPassword;
};
exports.default = customSalting;
