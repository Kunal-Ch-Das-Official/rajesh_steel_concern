"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const redisCacheKeys_1 = require("../../../redis/redisCacheKeys");
const redisClient_1 = __importDefault(require("../../../redis/redisClient"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const uuid_1 = require("uuid");
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const sendWelcomeMail_1 = __importDefault(require("../../../email/sendWelcomeMail"));
const envConfig_1 = __importDefault(require("../../../config/envConfig"));
const manualRegisterCtrl = async (req, res) => {
    const { verificationCode } = req.body;
    const { DIRECTOR_EMAIL_ONE, DIRECTOR_EMAIL_TWO, DIRECTOR_EMAIL_THREE, DIRECTOR_EMAIL_FOUR, DIRECTOR_EMAIL_FIVE, } = envConfig_1.default;
    const directorEmails = [
        DIRECTOR_EMAIL_ONE,
        DIRECTOR_EMAIL_TWO,
        DIRECTOR_EMAIL_THREE,
        DIRECTOR_EMAIL_FOUR,
        DIRECTOR_EMAIL_FIVE,
    ];
    try {
        if (!verificationCode) {
            return (0, badRequestRes_1.default)(res, "Verification code is required to proceed.");
        }
        else {
            const gaterCacheKey = `${redisCacheKeys_1.otpVerificationKey}:${verificationCode}`;
            const getVerificationData = await redisClient_1.default.get(gaterCacheKey);
            const verificationData = getVerificationData
                ? JSON.parse(getVerificationData)
                : null;
            const entryId = (0, uuid_1.v4)();
            // Find In DB if the user is a super user
            let isDirector = directorEmails.includes(verificationData.emailId);
            const registerNewUser = await prisma_1.default.users_data.create({
                data: {
                    id: entryId,
                    userName: verificationData.userName,
                    fullName: verificationData.fullName,
                    emailId: verificationData.emailId,
                    isEmailVerified: true,
                    password: verificationData.passwordHash,
                    role: isDirector === true ? "DIRECTOR" : "USER",
                    isActive: isDirector === true ? true : false,
                    directorResponse: isDirector === true ? "SUCCESS" : "PENDING",
                    respondBy: isDirector === true ? "SYSTEM" : null,
                    respondAt: isDirector === true ? new Date() : null,
                },
            });
            if (registerNewUser) {
                await redisClient_1.default.del(gaterCacheKey);
                (0, sendWelcomeMail_1.default)({
                    to: verificationData.emailId,
                    subject: "Welcome to Rajesh Steel Concern",
                    html: `<p>Dear ${verificationData.fullName},</p>
                 <p>Welcome to Rajesh Steel Concern! We are thrilled to have you on board.</p>
                 <p>Your account has been successfully created. Your account status is not active yet. It will be activated once approved by an admin.</p>
                 <p>We look forward to serving you and providing the best experience possible.</p>
                 <p>Please keep login credentials safe.</p>
                 <p>Best regards,<br/>Rajesh Steel Concern Team</p>`,
                });
                return (0, createdRes_1.default)(res, "User registered successfully, kindly wait for admin approval. Once approved, you will receive a confirmation email.");
            }
            else {
                return (0, notImplementedError_1.default)(res, "User registration failed. Please try again later.");
            }
        }
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error.message || "Something went wrong please try again later.");
    }
};
exports.default = manualRegisterCtrl;
