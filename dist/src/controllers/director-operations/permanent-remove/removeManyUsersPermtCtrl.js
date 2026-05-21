"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const cloudDestroyerMany_1 = __importDefault(require("../../../helper/asset-handler/cloudDestroyerMany"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const sendAlertMail_1 = __importDefault(require("../../../email/sendAlertMail"));
const envConfig_1 = __importDefault(require("../../../config/envConfig"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const removeManyUsersPermtCtrl = async (req, res) => {
    const { usersId } = req.body;
    if (!Array.isArray(usersId) || usersId.length === 0) {
        return (0, unprocessableRes_1.default)(res, "User ids parameter should be a non-empty array.");
    }
    try {
        // 1. Fetch all users
        const users = await prisma_1.default.users_data.findMany({
            where: { id: { in: usersId } },
        });
        if (users.length === 0) {
            return (0, notFoundRes_1.default)(res, "Requested users do not exist.");
        }
        // Optional strict check
        if (users.length !== usersId.length) {
            return (0, unprocessableRes_1.default)(res, "Some user ids do not exist. Please provide valid user ids only.");
        }
        // 2. Ensure ALL are temporarily removed
        const notRemovedUsers = users.filter((u) => u.isRemoved !== true);
        if (notRemovedUsers.length > 0) {
            return (0, unprocessableRes_1.default)(res, "Some users were not removed temporarily from records. They cannot be removed permanently.");
        }
        // 3. Delete from DB first (authoritative state)
        const deleteManyUsers = await prisma_1.default.users_data.deleteMany({
            where: { id: { in: usersId } },
        });
        if (deleteManyUsers.count === 0) {
            return (0, notImplementedError_1.default)(res, "Something went wrong. Unable to remove users permanently.");
        }
        // 4. Side effects (assets + emails) — failures should NOT break the response
        // Cloud asset deletion (make sure you’re passing the right identifier)
        (0, cloudDestroyerMany_1.default)(users.map((user) => user.id) // or user.avatarPublicId, etc.
        ).catch((err) => {
            console.error("Failed to destroy some user assets:", err);
        });
        // Email sending in parallel
        const emailPromises = users.map((user) => (0, sendAlertMail_1.default)(user.emailId, envConfig_1.default.SMTP_SENDER, "Account Removed Permanently - Rajesh Steel Concern", `
        <p>Dear ${user.userName || "User"},</p>
        <p>We regret to inform you that your account has been removed permanently.</p>
        <br/>
        <p>Please contact the support team for more information.</p>
        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
        `).catch((err) => {
            console.error(`Failed to send permanent removal email for user ${user.id}:`, err);
        }));
        // Option 1: fire-and-forget (fast response)
        // Do NOT await, just start them:
        // emailPromises;
        // Option 2: wait for emails to be attempted before responding:
        await Promise.all(emailPromises);
        return (0, successRes_1.default)(res, "All provided users’ accounts have been removed permanently from our database.");
    }
    catch (error) {
        console.error("removeManyUsersPermtCtrl error:", error);
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later.");
    }
};
exports.default = removeManyUsersPermtCtrl;
