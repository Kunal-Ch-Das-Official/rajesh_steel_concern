"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const envConfig_1 = __importDefault(require("../../config/envConfig"));
const cookieOptions_1 = require("../cookies/cookieOptions");
const unauthorizedRes_1 = __importDefault(require("../responses/client-error/unauthorizedRes"));
const successRes_1 = __importDefault(require("../responses/success-res/successRes"));
const notImplementedError_1 = __importDefault(require("../responses/server-error/notImplementedError"));
const sendAlertMail_1 = __importDefault(require("../../email/sendAlertMail"));
// / Function to generate JWT token and send response with authentication details
const tokenGenerator = async (cookieName, user, rememberUser, res) => {
    const token = jsonwebtoken_1.default.sign({ userId: user.id, userRole: user.role }, envConfig_1.default.JWT_SECRET, {
        algorithm: "HS256",
        expiresIn: "30d",
    });
    // During token verification
    let payload;
    try {
        payload = jsonwebtoken_1.default.verify(token, envConfig_1.default.JWT_SECRET);
    }
    catch (err) {
        return (0, unauthorizedRes_1.default)(res, err.message);
    }
    if (token) {
        res.cookie(cookieName, token, rememberUser === true ? cookieOptions_1.rememberCookieOptions : cookieOptions_1.forgotCookieOptions); // Set the JWT token in cookies
        const { userName, emailId } = user; // Extract username and email from user object
        // Send an email alert notifying the user of successful login
        await (0, sendAlertMail_1.default)(emailId, envConfig_1.default.SMTP_SENDER, "You've Successfully Logged In to Rajesh Steel Concern.", `<p>Dear ${userName},</p><p>Welcome to Rajesh Steel Concern! We're glad to have you on board.</p>` +
            `<p>This is a confirmation that you have successfully logged into your account associated with this email address.</p>` +
            `<p>If you did not initiate this login, please reset your password immediately or contact our support team.</p>` +
            `<p>Best regards,<br/>Rajesh Steel Concern Team</p>`).catch((err) => {
            console.error("Failed to send login alert:", err.message); // Log error if email sending fails
        });
        return (0, successRes_1.default)(res, "Login successful, welcome aboard!"); // Return success response
    }
    else {
        return (0, notImplementedError_1.default)(res, "Unable to generate token"); // Return not implemented response if token generation fails
    }
};
exports.default = tokenGenerator;
