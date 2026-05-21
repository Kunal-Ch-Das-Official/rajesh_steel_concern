"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const envConfig_1 = __importDefault(require("../config/envConfig"));
const sendVerificationOTP = async (options) => {
    const transporter = nodemailer_1.default.createTransport({
        host: envConfig_1.default.SMTP_PROTOCOL,
        port: Number(envConfig_1.default.SMTP_PORT || 465),
        secure: true, // true for 465, false for other ports
        auth: {
            user: envConfig_1.default.SMTP_SENDER, // <-- your email address
            pass: envConfig_1.default.SMTP_PASS, // <-- the app password
        },
    });
    // Example send
    await transporter.sendMail({
        from: `"Rajesh Steel Concern" <${envConfig_1.default.SMTP_SENDER}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
    });
};
exports.default = sendVerificationOTP;
