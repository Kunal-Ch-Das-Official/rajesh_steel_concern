"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const redisClient_1 = __importDefault(require("./redisClient"));
// Function to delete cache keys based on a pattern
async function deleteCacheByPrefix(prefix) {
    let cursor = "0"; // Start with the initial cursor for SCAN
    let deletedCount = 0;
    try {
        do {
            // Use the SCAN command with the MATCH option and the wildcard pattern
            const [newCursor, keys] = await redisClient_1.default.scan(cursor, "MATCH", `${prefix}:*`);
            // If matching keys are found, delete them
            if (keys.length > 0) {
                deletedCount += await redisClient_1.default.del(...keys); // Deletes all matching keys in one command
            }
            // Update cursor for the next iteration
            cursor = newCursor;
        } while (cursor !== "0"); // Continue scanning until the cursor is '0' (scan is complete)
        console.log(`${deletedCount} keys were deleted.`);
    }
    catch (error) {
        console.error("Error deleting keys by pattern with SCAN:", error);
    }
}
// redis.quit();
exports.default = deleteCacheByPrefix;
