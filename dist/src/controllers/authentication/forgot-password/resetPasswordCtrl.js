"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// or if your prisma client file is inside src/prisma/client.ts
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const customSalting_1 = __importDefault(require("../../../utils/custom-salting/customSalting"));
const sendAlertMail_1 = __importDefault(require("../../../email/sendAlertMail"));
const envConfig_1 = __importDefault(require("../../../config/envConfig"));
const prisma_1 = __importDefault(require("../../../prisma"));
const resetPasswordCtrl = async (req, res) => {
    try {
        const { userId, token } = req.params;
        const { newPassword, confirmPassword } = req.body;
        // ✅ Step 0: Validate params are strings
        if (typeof userId !== "string" || typeof token !== "string") {
            return (0, unprocessableRes_1.default)(res, "Invalid request parameters.");
        }
        // ✅ Step 1: Validate input
        if (!newPassword || !confirmPassword) {
            return (0, unprocessableRes_1.default)(res, "Both new password and confirm password are required.");
        }
        if (newPassword !== confirmPassword) {
            return (0, unprocessableRes_1.default)(res, "Passwords do not match. Please try again.");
        }
        // ✅ Step 2: Verify user existence
        const user = await prisma_1.default.users_data.findUnique({
            where: { id: userId },
        });
        if (!user) {
            return (0, notFoundRes_1.default)(res, "User not found with the provided ID.");
        }
        // ✅ Step 3: Verify reset token validity
        try {
            jsonwebtoken_1.default.verify(token, envConfig_1.default.JWT_SECRET);
        }
        catch (error) {
            return (0, unprocessableRes_1.default)(res, "Reset link is invalid or has expired. Please request a new one.");
        }
        // ✅ Step 4: Hash new password securely
        const hashedPassword = await (0, customSalting_1.default)(newPassword);
        // ✅ Step 5: Update password in the database
        const updatedUser = await prisma_1.default.users_data.update({
            where: { id: userId },
            data: { password: hashedPassword },
        });
        if (!updatedUser) {
            return (0, notImplementedError_1.default)(res, "Something went wrong while updating your password. Please try again later.");
        }
        // ✅ Step 6: Send confirmation email (non-blocking)
        try {
            await (0, sendAlertMail_1.default)(user.emailId, envConfig_1.default.SMTP_SENDER, "Password Successfully Reset - Rajesh Steel Concern", `
        <p>Dear ${user.fullName || "User"},</p>
        <p>Your password has been successfully reset.</p>
        <p>If you did not initiate this change, please contact our support team immediately.</p>
        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
        `);
        }
        catch (error) {
            console.error("⚠️ Failed to send confirmation email:", error.message);
            // Do not return error — password reset is successful regardless
        }
        // ✅ Step 7: Return success response
        return (0, successRes_1.default)(res, "Password has been successfully reset.");
    }
    catch (error) {
        console.error("🔥 Unexpected error in resetPassword:", error);
        return (0, notImplementedError_1.default)(res, error.message ||
            "An unexpected error occurred. Please try again later.");
    }
};
exports.default = resetPasswordCtrl;
