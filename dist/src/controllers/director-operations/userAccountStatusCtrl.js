"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const sendAlertMail_1 = __importDefault(require("../../email/sendAlertMail"));
const envConfig_1 = __importDefault(require("../../config/envConfig"));
const unprocessableRes_1 = __importDefault(require("../../utils/responses/client-error/unprocessableRes"));
const addNewVendorLedger_1 = require("../../ledgers/controllers/vendor-ledger/addNewVendorLedger");
const userAccountStatusCtrl = async (req, res) => {
    const { userId } = req.params;
    const { userRole, directorResponse, } = req.body;
    if (!req.currentUser) {
        return (0, unprocessableRes_1.default)(res, "Something went wrong, Logged-in users info missing.");
    }
    else {
        try {
            if (!userRole || !directorResponse) {
                return ((0, badRequestRes_1.default)(res, "Requested fields are missing, please check and try again"));
            }
            else {
                const findUserData = await prisma_1.default.users_data.findUnique({
                    where: {
                        id: userId,
                    },
                });
                if (!findUserData) {
                    return ((0, notFoundRes_1.default)(res, "Requested user is not exists, or something went wrong"));
                }
                else {
                    const approvedBy = req.currentUser.fullName;
                    const updateUserData = await prisma_1.default.users_data.update({
                        where: {
                            id: userId,
                        },
                        data: {
                            role: userRole,
                            isActive: directorResponse === "APPROVED" ? true : false,
                            directorResponse: directorResponse,
                            respondBy: approvedBy,
                            respondAt: new Date(),
                        },
                    });
                    if (!updateUserData) {
                        return ((0, notImplementedError_1.default)(res, "Failed to approve the user, please try again."));
                    }
                    else {
                        if (directorResponse === "APPROVED") {
                            //* ---------- CREATE LEDGER ENTRY ----------- //
                            if (userRole === "VENDOR") {
                                await (0, addNewVendorLedger_1.addNewVendorLedger)({
                                    id: updateUserData.id,
                                    userName: updateUserData.userName,
                                    fullName: updateUserData.fullName,
                                    emailId: updateUserData.emailId,
                                    isEmailVerified: updateUserData.isEmailVerified,
                                    role: updateUserData.role,
                                    directorResponse: updateUserData.directorResponse,
                                    respondBy: approvedBy,
                                    respondAt: new Date(),
                                });
                            }
                            await (0, sendAlertMail_1.default)(findUserData.emailId, envConfig_1.default.SMTP_SENDER, "Account Approval Notification - Rajesh Steel Concern", `<p>Dear ${findUserData.fullName},</p><p>Welcome to Rajesh Steel Concern! We're glad to have you on board.</p>` +
                                `<p>This is a confirmation that your account has been successfully approved.</p>` +
                                `<p>If you did not initiate this approval, please contact our support team.</p>` +
                                `<p>Go and login</p>` +
                                `<p>Best regards,<br/>Rajesh Steel Concern Team</p>`).catch((err) => {
                                console.error("Failed to send approval alert:", err.message); // Log error if email sending fails
                            });
                        }
                        else {
                            await (0, sendAlertMail_1.default)(findUserData.emailId, envConfig_1.default.SMTP_SENDER, "Account Rejection Notification - Rajesh Steel Concern", `<p>Dear ${findUserData.fullName},</p><p>We regret to inform you that your account registration with Rajesh Steel Concern has been rejected.</p>` +
                                `<p>If you have any questions or require further information, please feel free to contact our support team.</p>` +
                                `<p>Best regards,<br/>Rajesh Steel Concern Team</p>`).catch((err) => {
                                console.error("Failed to send rejection alert:", err.message); // Log error if email sending fails
                            });
                        }
                        return (0, successRes_1.default)(res, "User status updated successfully.");
                    }
                }
            }
        }
        catch (error) {
            return (0, internalServerError_1.default)(res, error.message);
        }
    }
};
exports.default = userAccountStatusCtrl;
