"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const googleConfig_1 = require("../../../config/googleConfig");
const axios_1 = __importDefault(require("axios"));
const envConfig_1 = __importDefault(require("../../../config/envConfig"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const badGatewayError_1 = __importDefault(require("../../../utils/responses/server-error/badGatewayError"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const unauthorizedRes_1 = __importDefault(require("../../../utils/responses/client-error/unauthorizedRes"));
const tokenGenerator_1 = __importDefault(require("../../../utils/token/tokenGenerator"));
const sendWelcomeMail_1 = __importDefault(require("../../../email/sendWelcomeMail"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const googleLoginCtrl = async (req, res) => {
    const { code } = req.query;
    try {
        if (typeof code !== "string") {
            return (0, unprocessableRes_1.default)(res, "The provided format of the code by the google is invalid.");
        }
        else {
            const googleResponse = await googleConfig_1.oauth2client.getToken(code);
            googleConfig_1.oauth2client.setCredentials(googleResponse.tokens);
            const fetchedUser = await axios_1.default.get(envConfig_1.default.GOOGLE_AUTH_PROVIDER_URL, {
                headers: {
                    Authorization: `Bearer ${googleResponse.tokens.access_token}`,
                },
            });
            if (!fetchedUser) {
                return (0, notFoundRes_1.default)(res, "Unable to fetch user data from google, please try again.");
            }
            else {
                const { email, name } = fetchedUser.data;
                if (!email || !name) {
                    return (0, badGatewayError_1.default)(res, "Name or Email is missing.");
                }
                const checkIsUserExist = await prisma_1.default.users_data.findUnique({
                    where: {
                        emailId: email,
                    },
                });
                if (!checkIsUserExist) {
                    return (0, unauthorizedRes_1.default)(res, "Requested user does not exist in the database.");
                }
                else {
                    if (checkIsUserExist.isActive === false) {
                        return (0, unauthorizedRes_1.default)(res, "Account not been active yet, please wait until your account is being activate");
                    }
                    else {
                        await (0, tokenGenerator_1.default)(`access_token`, checkIsUserExist, true, res);
                        (0, sendWelcomeMail_1.default)({
                            to: checkIsUserExist.emailId,
                            subject: "Welcome to Rajesh Steel Concern",
                            html: `<p>Dear ${checkIsUserExist.fullName},</p>
                 <p>Welcome to Rajesh Steel Concern! We are thrilled to have you on board.</p>
                 <p>Your account has been successfully created. Your account status is not active yet. It will be activated once approved by an admin.</p>
                 <p>We look forward to serving you and providing the best experience possible.</p>
                 <p>Please keep login credentials safe.</p>
                 <p>Best regards,<br/>Rajesh Steel Concern Team</p>`,
                        });
                    }
                }
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later.");
    }
};
exports.default = googleLoginCtrl;
