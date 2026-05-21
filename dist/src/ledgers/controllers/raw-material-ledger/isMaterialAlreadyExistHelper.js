"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const isMaterialAlreadyExistHelper = async (id) => {
    try {
        if (!id)
            return false;
        const exists = await redisClient_1.default.exists(`raw_material:item:${id}`);
        return exists === 1;
    }
    catch (error) {
        console.error("Redis EXISTS Error:", error);
        return false;
    }
};
exports.default = isMaterialAlreadyExistHelper;
