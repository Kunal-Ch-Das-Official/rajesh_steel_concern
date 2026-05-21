"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const redisCacheKeys_1 = require("../../../redis/redisCacheKeys");
const sendVerificationOTP_1 = __importDefault(require("../../../email/sendVerificationOTP"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const deleteAccountInitCtrl = async (req, res) => {
    var _a;
    const userId = (_a = req.currentUser) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return (0, badRequestRes_1.default)(res, "User ID is missing in request parameters. Please provide a valid User ID to proceed with account deletion.");
    }
    else {
        const findRequestedUser = await prisma_1.default.users_data.findUnique({
            where: {
                id: userId,
            },
        });
        if (!findRequestedUser) {
            return (0, badRequestRes_1.default)(res, "The specified user account does not exist. Please verify the User ID and try again.");
        }
        else {
            const sixDigitCode = Math.floor(100000 + Math.random() * 900000).toString();
            const otpKeyDetails = {
                code: sixDigitCode,
                userId: findRequestedUser.id,
            };
            const saveOtpToRedis = await redisClient_1.default.setex(`${redisCacheKeys_1.removeAccountOTPKey}:${sixDigitCode}`, 15 * 60, // 15 minutes
            JSON.stringify(otpKeyDetails));
            if (!saveOtpToRedis) {
                return (0, badRequestRes_1.default)(res, "Failed to initiate account deletion process. Please try again later.");
            }
            else {
                // ✅ Send OTP Email (wrapped in try-catch to handle async send errors gracefully)
                try {
                    await (0, sendVerificationOTP_1.default)({
                        to: findRequestedUser.emailId,
                        subject: "Your Verification Code",
                        html: `
          <p>Hello ${findRequestedUser.fullName},</p>
          <p>Your verification code is: <strong>${sixDigitCode}</strong></p>
          <p>This code will expire in 15 minutes.</p>
        `,
                    });
                    return res.status(200).json({
                        message: "Successful!",
                        details: "OTP sent successfully to the registered email address. Please check your inbox to proceed with account deletion.",
                        user: findRequestedUser,
                    });
                }
                catch (mailError) {
                    console.error("Error sending verification email:", mailError);
                    return (0, internalServerError_1.default)(res, "Failed to send verification email. Please try again later.");
                }
            }
        }
    }
};
exports.default = deleteAccountInitCtrl;
