"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const customSalting_1 = __importDefault(require("../../../utils/custom-salting/customSalting"));
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const redisCacheKeys_1 = require("../../../redis/redisCacheKeys");
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const sendVerificationOTP_1 = __importDefault(require("../../../email/sendVerificationOTP"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const otpGenerateAndSendCtrl = async (req, res) => {
    const { userName, fullName, emailId, password, confirmPassword, } = req.body;
    // ✅ Validate required fields
    if (!userName || !fullName || !emailId || !password || !confirmPassword) {
        return (0, badRequestRes_1.default)(res, "All fields are required to proceed.");
    }
    // ✅ Validate password match
    if (password !== confirmPassword) {
        return (0, badRequestRes_1.default)(res, "Password and Confirm Password do not match.");
    }
    try {
        // ✅ Check if user already exists by email OR username
        const existingUser = await prisma_1.default.users_data.findFirst({
            where: {
                OR: [{ emailId }, { userName }],
            },
        });
        if (existingUser) {
            if (existingUser.emailId === emailId) {
                return (0, badRequestRes_1.default)(res, "User with this email ID already exists.");
            }
            if (existingUser.userName === userName) {
                return (0, badRequestRes_1.default)(res, "User with this username already exists.");
            }
        }
        // ✅ Generate a random six-digit OTP
        const sixDigitCode = Math.floor(100000 + Math.random() * 900000).toString();
        // ✅ Hash password securely
        const passwordHash = await (0, customSalting_1.default)(password);
        // ✅ Prepare user data for Redis
        const usersData = {
            userName,
            fullName,
            emailId,
            passwordHash,
            verificationCode: sixDigitCode,
        };
        // ✅ Save to Redis with a 15-minute expiration
        const saveOtpToRedis = await redisClient_1.default.setex(`${redisCacheKeys_1.otpVerificationKey}:${sixDigitCode}`, 15 * 60, // 15 minutes
        JSON.stringify(usersData));
        if (saveOtpToRedis !== "OK") {
            return (0, notImplementedError_1.default)(res, "Failed to store OTP in Redis. Please try again later.");
        }
        // ✅ Send OTP Email (wrapped in try-catch to handle async send errors gracefully)
        try {
            await (0, sendVerificationOTP_1.default)({
                to: emailId,
                subject: "Your Verification Code",
                html: `
          <p>Hello ${fullName},</p>
          <p>Your verification code is: <strong>${sixDigitCode}</strong></p>
          <p>This code will expire in 15 minutes.</p>
        `,
            });
        }
        catch (mailError) {
            console.error("Error sending verification email:", mailError);
            return (0, internalServerError_1.default)(res, "Failed to send verification email. Please try again later.");
        }
        // ✅ Success response
        return (0, successRes_1.default)(res, "Verification code sent successfully to your email.");
    }
    catch (error) {
        console.error("Error in OTP generation:", error);
        return (0, internalServerError_1.default)(res, error.message);
    }
};
exports.default = otpGenerateAndSendCtrl;
