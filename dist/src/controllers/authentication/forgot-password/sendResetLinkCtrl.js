"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const emailValidator_1 = __importDefault(require("../../../utils/email-validator/emailValidator"));
const envConfig_1 = __importDefault(require("../../../config/envConfig"));
const sendAlertMail_1 = __importDefault(require("../../../email/sendAlertMail"));
const sendResetLinkCtrl = async (req, res) => {
    try {
        const { emailId } = req.body;
        // ✅ Validate email presence
        if (!emailId) {
            return (0, unprocessableRes_1.default)(res, "Email ID is missing. Please provide a valid email.");
        }
        // ✅ Validate email format
        if (!(0, emailValidator_1.default)(emailId)) {
            return (0, badRequestRes_1.default)(res, "Invalid email format. Please provide a valid email address.");
        }
        // ✅ Find user in database
        const user = await prisma_1.default.users_data.findFirst({
            where: { emailId },
        });
        if (!user) {
            return (0, notFoundRes_1.default)(res, "No user found with the provided email ID.");
        }
        // ✅ Generate JWT reset token
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, envConfig_1.default.JWT_SECRET, {
            expiresIn: "15m", // Token valid for 15 minutes
        });
        // ✅ Construct secure reset URL
        const resetLink = `${envConfig_1.default.RAJESH_STEEL_CONCERN_CLIENT_URL}/reset-password/${user.id}/${token}`;
        // ✅ Send reset email
        try {
            await (0, sendAlertMail_1.default)(emailId, envConfig_1.default.SMTP_SENDER, "Password Reset Request - Rajesh Steel Concern", `
        <p>Dear ${user.userName || "User"},</p>
        <p>We received a request to reset your password. Please click the link below to set a new password. This link is valid for 15 minutes.</p>
        <p><a href="${resetLink}" target="_blank" style="color: #2563eb;">Reset Your Password</a></p>
        <p>If you did not request a password reset, please ignore this email.</p>
        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
        `);
        }
        catch (error) {
            console.error("❌ Failed to send password reset email:", error.message);
            return (0, notImplementedError_1.default)(res, "Failed to send password reset email. Please try again later.");
        }
        // ✅ Respond success
        return (0, successRes_1.default)(res, "Password reset link has been sent to your email address.");
    }
    catch (error) {
        console.error("🔥 Unexpected error in sendResetLink:", error);
        return (0, notImplementedError_1.default)(res, error.message ||
            "An unexpected error occurred. Please try again later.");
    }
};
exports.default = sendResetLinkCtrl;
