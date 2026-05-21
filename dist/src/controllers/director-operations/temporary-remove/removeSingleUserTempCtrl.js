"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const sendAlertMail_1 = __importDefault(require("../../../email/sendAlertMail"));
const envConfig_1 = __importDefault(require("../../../config/envConfig"));
const removeSingleUserTempCtrl = async (req, res) => {
    const { userId } = req.params;
    if (!userId) {
        return (0, badRequestRes_1.default)(res, "User ID is required to remove a user");
    }
    else {
        const findUsersData = await prisma_1.default.users_data.findUnique({
            where: {
                id: userId,
            },
        });
        if (!findUsersData) {
            return (0, notFoundRes_1.default)(res, "Requested user does not exist");
        }
        else {
            const removeUser = await prisma_1.default.users_data.update({
                where: {
                    id: userId,
                },
                data: {
                    isRemoved: true,
                    isActive: false,
                    updatedAt: new Date()
                },
            });
            if (!removeUser) {
                return (0, notFoundRes_1.default)(res, "Failed to remove user");
            }
            else {
                await (0, sendAlertMail_1.default)(removeUser.emailId, envConfig_1.default.SMTP_SENDER, "Account Suspension Message - Rajesh Steel Concern", `
        <p>Dear ${removeUser.userName || "User"},</p>
       <p>We regrate to inform you that we are suspend your account. Your account will be locked from now you won't be able to login in our portal.</p>
       <br/>
       <p>Please contact to support team for more info</p>

        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
        `);
            }
            return (0, successRes_1.default)(res, "User removed successfully");
        }
    }
};
exports.default = removeSingleUserTempCtrl;
