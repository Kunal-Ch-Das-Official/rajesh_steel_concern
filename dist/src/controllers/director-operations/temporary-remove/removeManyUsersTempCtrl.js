"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const sendAlertMail_1 = __importDefault(require("../../../email/sendAlertMail"));
const envConfig_1 = __importDefault(require("../../../config/envConfig"));
const removeManyUsersTempCtrl = async (req, res) => {
    const { usersId } = req.body;
    // 1. Validate payload once (not inside the loop)
    if (!Array.isArray(usersId) || usersId.length === 0) {
        return (0, unprocessableRes_1.default)(res, "User ids parameter should be a non-empty array.");
    }
    // 2. Fetch all requested users in one query
    const users = await prisma_1.default.users_data.findMany({
        where: {
            id: { in: usersId },
        },
    });
    if (users.length === 0) {
        return (0, notFoundRes_1.default)(res, "Requested users do not exist.");
    }
    // Optional strict check: fail if some IDs are missing
    if (users.length !== usersId.length) {
        return (0, unprocessableRes_1.default)(res, "Some user ids do not exist. Please provide valid user ids only.");
    }
    // 3. Bulk update all users in one query
    const updateResult = await prisma_1.default.users_data.updateMany({
        where: {
            id: { in: usersId },
        },
        data: {
            isRemoved: true,
            isActive: false,
            updatedAt: new Date(),
        },
    });
    if (updateResult.count === 0) {
        return (0, notImplementedError_1.default)(res, "Something went wrong. Unable to remove users.");
    }
    // 4. Send all emails in parallel (much faster than sequential awaits in a loop)
    const emailPromises = users.map((user) => (0, sendAlertMail_1.default)(user.emailId, envConfig_1.default.SMTP_SENDER, "Account Suspension Message - Rajesh Steel Concern", `
        <p>Dear ${user.userName || "User"},</p>
        <p>We regret to inform you that we have suspended your account. Your account will be locked from now and you won't be able to log in to our portal.</p>
        <br/>
        <p>Please contact the support team for more information.</p>
        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
      `).catch((err) => {
        // Avoid breaking all because of one email failure
        console.error(`Failed to send suspension email for user ${user.id}:`, err);
    }));
    // Option A: Wait for emails to finish before responding (still faster than sequential)
    await Promise.all(emailPromises);
    // Option B (even faster for the API user): do NOT await emails
    // emailPromises are already caught, so no unhandled rejections.
    // Example:
    // emailPromises; // just start them and don't await
    return (0, successRes_1.default)(res, "Requested users have been successfully removed.");
};
exports.default = removeManyUsersTempCtrl;
