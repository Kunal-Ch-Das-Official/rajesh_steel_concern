"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const authRequiredRes_1 = __importDefault(require("../../../utils/responses/client-error/authRequiredRes"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const customSalting_1 = __importDefault(require("../../../utils/custom-salting/customSalting"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const changePasswordCtrl = async (req, res) => {
    const { newPassword, confirmPassword } = req.body;
    if (!req.currentUser) {
        return (0, authRequiredRes_1.default)(res, "Request is invalid, requested user not authenticated.");
    }
    if (!newPassword || !confirmPassword) {
        return (0, badRequestRes_1.default)(res, "New password and confirmation password are required.");
    }
    if (newPassword !== confirmPassword) {
        return (0, badRequestRes_1.default)(res, "New password and confirmation password do not match.");
    }
    const findRequestedUser = await prisma_1.default.users_data.findUnique({
        where: { id: req.currentUser.id },
    });
    if (!findRequestedUser) {
        return (0, authRequiredRes_1.default)(res, "Requested user not found, authentication invalid.");
    }
    const saltedPassword = await (0, customSalting_1.default)(newPassword);
    const updatePassword = await prisma_1.default.users_data.update({
        where: { id: findRequestedUser.id },
        data: {
            password: saltedPassword,
        },
    });
    if (!updatePassword) {
        return (0, notImplementedError_1.default)(res, "Failed to update the password, please try again later.");
    }
    else {
        return (0, successRes_1.default)(res, "Password updated successfully.");
    }
};
exports.default = changePasswordCtrl;
