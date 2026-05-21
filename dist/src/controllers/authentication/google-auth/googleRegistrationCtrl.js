"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const googleConfig_1 = require("../../../config/googleConfig");
const axios_1 = __importDefault(require("axios"));
const envConfig_1 = __importDefault(require("../../../config/envConfig"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const uuid_1 = require("uuid");
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const googleRegistrationCtrl = async (req, res) => {
    try {
        const { code } = req.query;
        const { DIRECTOR_EMAIL_ONE, DIRECTOR_EMAIL_TWO, DIRECTOR_EMAIL_THREE, DIRECTOR_EMAIL_FOUR, DIRECTOR_EMAIL_FIVE, } = envConfig_1.default;
        const directorEmails = [
            DIRECTOR_EMAIL_ONE,
            DIRECTOR_EMAIL_TWO,
            DIRECTOR_EMAIL_THREE,
            DIRECTOR_EMAIL_FOUR,
            DIRECTOR_EMAIL_FIVE,
        ];
        if (typeof code !== "string") {
            return (0, unprocessableRes_1.default)(res, "Invalid or missing code parameter");
        }
        // 1. Exchange code for tokens
        const googleResponse = await googleConfig_1.oauth2client.getToken(code);
        googleConfig_1.oauth2client.setCredentials(googleResponse.tokens);
        // 2. Fetch user info from Google
        const fetchedUser = await axios_1.default.get(envConfig_1.default.GOOGLE_AUTH_PROVIDER_URL, {
            headers: {
                Authorization: `Bearer ${googleResponse.tokens.access_token}`,
            },
        });
        if (!fetchedUser || !fetchedUser.data) {
            return (0, notFoundRes_1.default)(res, "User not found from Google.");
        }
        const { email, name, picture } = fetchedUser.data;
        if (!email || !name) {
            return (0, badRequestRes_1.default)(res, "Missing required user fields from Google.");
        }
        // 3. Check if user exists
        const isPreviousUser = await prisma_1.default.users_data.findUnique({
            where: { emailId: email },
        });
        if ((isPreviousUser === null || isPreviousUser === void 0 ? void 0 : isPreviousUser.isActive) === false) {
            (0, unprocessableRes_1.default)(res, "This account status is not active. Please contact to admin to activate this profile.");
        }
        if ((isPreviousUser === null || isPreviousUser === void 0 ? void 0 : isPreviousUser.emailId) === email) {
            return (0, badRequestRes_1.default)(res, "User already registered, proceed to login. ");
        }
        const isDirector = directorEmails.includes(email);
        // 4. Create new user
        const entryId = (0, uuid_1.v4)();
        const createUsername = name.trim().toLowerCase();
        const registerNewUser = await prisma_1.default.users_data.create({
            data: {
                id: entryId,
                userName: createUsername,
                fullName: name,
                avatar: picture,
                emailId: email,
                isEmailVerified: true,
                role: isDirector === true ? "DIRECTOR" : "USER",
                isActive: isDirector === true ? true : false,
                directorResponse: isDirector === true ? "APPROVED" : "PENDING",
                respondBy: isDirector === true ? "System" : null,
                respondAt: isDirector === true ? new Date() : null,
                isGoogleUser: true,
            },
        });
        if (!registerNewUser) {
            return (0, notImplementedError_1.default)(res, "Unable to register user. Try again later.");
        }
        else {
            if (isDirector) {
                return (0, createdRes_1.default)(res, "User registered successfully as director. Please go and sign in");
            }
            else {
                return (0, createdRes_1.default)(res, "User registered successfully. Please wait for admin approval");
            }
        }
    }
    catch (error) {
        console.error("Google Registration Error:", error);
        return (0, notImplementedError_1.default)(res, "Internal server error.");
    }
};
exports.default = googleRegistrationCtrl;
