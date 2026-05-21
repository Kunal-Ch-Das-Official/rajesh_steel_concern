"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const redisClient_1 = __importDefault(require("./redisClient"));
async function removeCacheKey(key) {
    try {
        const keyExists = await redisClient_1.default.exists(key);
        if (keyExists === 1) {
            const result = await redisClient_1.default.del(key);
            if (result > 0) {
                console.log(`Key ${key} was deleted successfully.`);
            }
            else {
                console.log(`Key ${key} does not exist.`);
            }
        }
        else {
            console.log("Key dose'nt exists!");
        }
    }
    catch (error) {
        console.error("Error deleting key:", error);
    }
}
exports.default = removeCacheKey;
