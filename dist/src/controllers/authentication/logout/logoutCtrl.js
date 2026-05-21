"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const cookieOptions_1 = require("../../../utils/cookies/cookieOptions");
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const logoutUserCtrl = async (req, res) => {
    const isUser = req.currentUser;
    if (!isUser) {
        return (0, badRequestRes_1.default)(res, "Logged-in user was not found. Please login before logout. ");
    }
    res.clearCookie("access_token", cookieOptions_1.rememberCookieOptions);
    res.clearCookie("access_token", cookieOptions_1.forgotCookieOptions);
    return (0, successRes_1.default)(res, "Requested user has been logged out successfully.");
};
exports.default = logoutUserCtrl;
