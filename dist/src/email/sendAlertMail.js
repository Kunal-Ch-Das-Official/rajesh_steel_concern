"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const envConfig_1 = __importDefault(require("../config/envConfig"));
const sendAlertMail = async (sendTo, senderId, mailSubject, emailTemplate) => {
    try {
        const transporter = nodemailer_1.default.createTransport({
            host: envConfig_1.default.SMTP_PROTOCOL,
            port: Number(envConfig_1.default.SMTP_PORT || 465),
            secure: true,
            auth: {
                user: senderId,
                pass: envConfig_1.default.SMTP_PASS,
            },
            authMethod: "PLAIN",
        });
        const info = await transporter.sendMail({
            from: `Rajesh Steel Concern <${senderId}>`,
            to: sendTo,
            subject: mailSubject,
            html: emailTemplate,
        });
        console.log("Email sent:", info.response);
        return {
            success: true,
            message: "Email alert has been sent successfully!",
            details: info.response,
        };
    }
    catch (error) {
        console.error("Error sending email:", error);
        return {
            success: false,
            message: "Failed to send email.",
            details: error.message,
        };
    }
};
exports.default = sendAlertMail;
