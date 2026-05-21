"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const redisCacheKeys_1 = require("../../../redis/redisCacheKeys");
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const removeUserCtrl = async (req, res) => {
    const { oneTimePassword } = req.body;
    if (!oneTimePassword) {
        return (0, badRequestRes_1.default)(res, "OTP is missing in the request body. Please provide the OTP to proceed with account deletion.");
    }
    else {
        const getOTPInRedis = await redisClient_1.default.get(`${redisCacheKeys_1.removeAccountOTPKey}:${oneTimePassword}`);
        if (!getOTPInRedis) {
            return (0, badRequestRes_1.default)(res, "The provided OTP is invalid or has expired. Please request a new OTP to proceed with account deletion.");
        }
        else {
            const otpDetails = JSON.parse(getOTPInRedis);
            const removeUserAccount = await prisma_1.default.users_data.delete({
                where: {
                    id: otpDetails.userId,
                },
            });
            if (!removeUserAccount) {
                return (0, badRequestRes_1.default)(res, "Failed to delete the user account. Please try again later.");
            }
            else {
                // ✅ Optionally, you might want to remove the OTP from Redis after successful deletion
                await redisClient_1.default.del(`${redisCacheKeys_1.removeAccountOTPKey}:${oneTimePassword}`);
                return (0, successRes_1.default)(res, "User account deleted successfully.");
            }
        }
    }
};
exports.default = removeUserCtrl;
