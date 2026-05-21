"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const playwright_1 = require("playwright");
const path_1 = __importDefault(require("path"));
const ejs_1 = __importDefault(require("ejs"));
const generateWeeklyPaymentVoucher = async (props) => {
    let browser;
    try {
        /** ----------- RENDER HTML ----------- */
        const html = await ejs_1.default.renderFile(path_1.default.join(__dirname, "templates", "labour-voucher.html"), props);
        /** ----------- PLAYWRIGHT ----------- */
        browser = await playwright_1.chromium.launch({
            headless: true,
            // DO NOT set executablePath unless you are pointing to /app/pw-browsers/...
            args: ["--no-sandbox", "--disable-setuid-sandbox"],
        });
        const page = await browser.newPage();
        await page.setContent(html, {
            waitUntil: "networkidle",
            timeout: 30000,
        });
        const pdfBuffer = await page.pdf({
            format: "A5", // ✅ Correct paper size
            printBackground: true,
            margin: {
                top: "15mm",
                bottom: "15mm",
                left: "12mm",
                right: "12mm",
            },
        });
        /** ----------- RETURN FILE ----------- */
        return {
            fieldname: "file",
            originalname: `labour-payment-voucher-${props.voucherNo}.pdf`,
            encoding: "7bit",
            mimetype: "application/pdf",
            buffer: pdfBuffer,
            size: pdfBuffer.length,
        };
    }
    finally {
        if (browser) {
            await browser.close();
        }
    }
};
exports.default = generateWeeklyPaymentVoucher;
