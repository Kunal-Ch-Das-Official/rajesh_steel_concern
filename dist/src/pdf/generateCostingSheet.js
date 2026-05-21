"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const playwright_1 = require("playwright");
const path_1 = __importDefault(require("path"));
const ejs_1 = __importDefault(require("ejs"));
const generateCostingSheet = async (costingData) => {
    const { tenderNo, itemDescription, requiredRawItems, makingCharges, salesPromotion, profitMargin, freightCharges, gstCharges, } = costingData;
    /** ---------------- CALCULATIONS ---------------- */
    const costingItems = [];
    const additionalItems = [];
    const lprDocs = costingData.lprDocs;
    // 1️⃣ Raw Materials
    requiredRawItems.forEach((item) => {
        const weight = Number(item.weightPerPcs) || 0;
        const rate = Number(item.ratePerKg) || 0;
        const inwardCarriageCost = Number(item.inwardCarriageCharge) || 0;
        // ✅ Correct formula
        const amount = weight * rate + inwardCarriageCost;
        costingItems.push({
            title: item.itemName,
            weight,
            rate,
            inwardCarriageCost,
            amount,
        });
    });
    // 2️⃣ Making Charges
    makingCharges.forEach((item) => {
        const rate = Number(item.rate) || 0;
        costingItems.push({
            title: item.cause,
            weight: "-",
            rate,
            inwardCarriageCost: 0,
            amount: rate,
        });
    });
    const grossTotal = costingItems.reduce((acc, i) => acc + i.amount, 0);
    // 3️⃣ Sales Promotion
    if (salesPromotion !== undefined && salesPromotion !== null) {
        const percent = Number(salesPromotion);
        additionalItems.push({
            title: `Sales Promotion (${percent}%)`,
            rate: percent,
            amount: (grossTotal * percent) / 100,
        });
    }
    // 4️⃣ Profit Margin
    if (profitMargin !== undefined && profitMargin !== null) {
        const percent = Number(profitMargin);
        additionalItems.push({
            title: `Profit Margin (${percent}%)`,
            rate: percent,
            amount: (grossTotal * percent) / 100,
        });
    }
    const additionalTotal = additionalItems.reduce((acc, i) => acc + i.amount, 0);
    const netTotal = grossTotal + additionalTotal;
    // 5️⃣ Consignee totals (NO quantity multiplication)
    const consigneeTotals = freightCharges.map((item) => {
        const freightAmount = Number(item.rate) || 0;
        const base = netTotal + freightAmount;
        const gstPercent = Number(gstCharges) || 0;
        const gstAmount = (base * gstPercent) / 100;
        return {
            consignee: item.consignee,
            freightAmount,
            gstPercent,
            gstAmount,
            grandTotal: base + gstAmount,
            rate: item.rate,
        };
    });
    /** ---------------- HTML RENDER ---------------- */
    const html = await ejs_1.default.renderFile(path_1.default.join(__dirname, "templates/costing-sheet.html"), {
        tenderNo,
        itemDescription,
        costingItems,
        additionalItems,
        grossTotal,
        netTotal,
        consigneeTotals,
        date: new Date().toLocaleDateString(),
        lprDocs,
    });
    /** ---------------- PLAYWRIGHT PDF ---------------- */
    const browser = await playwright_1.chromium.launch({
        headless: true,
        // DO NOT set executablePath unless you are pointing to /app/pw-browsers/...
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle" });
    const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: {
            top: "20mm",
            bottom: "20mm",
            left: "15mm",
            right: "15mm",
        },
    });
    await browser.close();
    return {
        fieldname: "file",
        originalname: "costing_sheet.pdf",
        encoding: "7bit",
        mimetype: "application/pdf",
        buffer: pdfBuffer,
        size: pdfBuffer.length,
    };
};
exports.default = generateCostingSheet;
