"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const emailValidator_1 = __importDefault(require("../../../utils/email-validator/emailValidator"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const tokenGenerator_1 = __importDefault(require("../../../utils/token/tokenGenerator"));
const unauthorizedRes_1 = __importDefault(require("../../../utils/responses/client-error/unauthorizedRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const manualLoginCtrl = async (req, res) => {
    const { emailId, password, isRememberMe, } = req.body;
    try {
        if (!emailId || !password) {
            return (0, badRequestRes_1.default)(res, "All fields are required to proceed.");
        }
        else {
            const isEmailFormatValid = (0, emailValidator_1.default)(emailId); // Validate email format
            if (!isEmailFormatValid) {
                return (0, badRequestRes_1.default)(res, "Invalid email format please provide a valid email id."); // Return bad request response if email format is invalid
            }
            else {
                const isEmailExists = await prisma_1.default.users_data.findFirst({
                    where: {
                        emailId: emailId,
                    },
                });
                if (!isEmailExists) {
                    return (0, unauthorizedRes_1.default)(res, "If you don't have an account, please create one.");
                }
                else {
                    if (isEmailExists.isActive === false) {
                        return (0, unauthorizedRes_1.default)(res, "Your account is not active yet. Please wait for admin approval. Once approved, you will receive a confirmation email.");
                    }
                    else {
                        const isPasswordMatch = await bcrypt_1.default.compare(password, isEmailExists.password);
                        if (!isPasswordMatch) {
                            return (0, unauthorizedRes_1.default)(res, "Invalid email or password. Please try again.");
                        }
                        else {
                            await (0, tokenGenerator_1.default)(`access_token`, isEmailExists, isRememberMe, res);
                        }
                    }
                }
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message);
    }
};
exports.default = manualLoginCtrl;
