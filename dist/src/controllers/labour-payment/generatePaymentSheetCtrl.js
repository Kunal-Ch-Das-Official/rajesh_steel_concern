"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const amountToINRWords_1 = require("../../helper/inr-to-word-converter/amountToINRWords");
const generateWeeklyPaymentVoucher_1 = __importDefault(require("../../pdf/generateWeeklyPaymentVoucher"));
const cloudUploader_1 = __importDefault(require("../../helper/asset-handler/cloudUploader"));
const uuid_1 = require("uuid");
const FOOD_ALLOWANCE = 75;
function parseISODateStrict(s) {
    const d = new Date(s);
    if (isNaN(d.getTime()))
        throw new Error("Invalid date");
    return d;
}
const generatePaymentSheetCtrl = async (req, res) => {
    var _a;
    const { labourId } = req.params;
    const fromDateQ = req.query.fromDate;
    const toDateQ = req.query.toDate;
    try {
        /** ---------------- VALIDATION ---------------- */
        if (!labourId) {
            return (0, badRequestRes_1.default)(res, "labourId parameter is required.");
        }
        if (!fromDateQ || !toDateQ) {
            return (0, badRequestRes_1.default)(res, "fromDate and toDate query parameters are required.");
        }
        let startDate;
        let endDate;
        try {
            startDate = parseISODateStrict(fromDateQ);
            endDate = parseISODateStrict(toDateQ);
        }
        catch {
            return (0, badRequestRes_1.default)(res, "fromDate and toDate must be valid ISO date strings.");
        }
        if (startDate.getTime() > endDate.getTime()) {
            return (0, badRequestRes_1.default)(res, "fromDate must be earlier than or equal to toDate.");
        }
        /** ---------------- FETCH LABOUR ---------------- */
        const labour = await prisma_1.default.labour_details.findUnique({
            where: { id: labourId, isRemoved: false },
        });
        if (!labour) {
            return (0, notFoundRes_1.default)(res, "Requested labour details was not found.");
        }
        const dailyWageNum = Number((_a = labour.dailyWage) !== null && _a !== void 0 ? _a : 0);
        if (!Number.isFinite(dailyWageNum) || dailyWageNum <= 0) {
            return (0, badRequestRes_1.default)(res, "Labour does not have a valid dailyWage configured.");
        }
        /** ---------------- FETCH WORK RECORDS ---------------- */
        const records = await prisma_1.default.inhouse_production_labour.findMany({
            where: {
                labourId: labour.id,
                isAbsent: false,
                dateOfWork: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            orderBy: { dateOfWork: "asc" },
        });
        if (!records.length) {
            return (0, notFoundRes_1.default)(res, "No work records found for this labour in the provided date range.");
        }
        /** ---------------- HOURLY RATE ---------------- */
        const hourlyRate = dailyWageNum / 8;
        /** ---------------- GROUP RECORDS BY DATE ---------------- */
        const groupedRecords = {};
        records.forEach((rec) => {
            var _a;
            const dateKey = new Date(rec.dateOfWork).toLocaleDateString("en-CA");
            const hours = Number((_a = rec.workingHour) !== null && _a !== void 0 ? _a : 0);
            if (!groupedRecords[dateKey]) {
                groupedRecords[dateKey] = 0;
            }
            groupedRecords[dateKey] += hours;
        });
        /** ---------------- DAILY CALCULATIONS ---------------- */
        const tableData = Object.entries(groupedRecords).map(([date, hours]) => {
            const totalWorkingHourDay = Number(hours);
            const netWorkingHour = totalWorkingHourDay > 8.5
                ? totalWorkingHourDay - 1
                : totalWorkingHourDay;
            const overtimeHours = totalWorkingHourDay > 9 ? totalWorkingHourDay - 9 : 0;
            const wage = hourlyRate * netWorkingHour;
            const workDateObj = new Date(date);
            const workingDay = workDateObj.toLocaleDateString("en-IN", {
                weekday: "short",
            });
            return {
                workDate: date,
                workingDay,
                dailyWorkingHours: netWorkingHour > 8 ? netWorkingHour - overtimeHours : netWorkingHour,
                overtimeHours: Number(overtimeHours.toFixed(2)),
                dailyWage: Number(wage.toFixed(2)),
                foodAllowence: netWorkingHour >= 8 ? FOOD_ALLOWANCE : 0,
            };
        });
        /** ---------------- TOTAL CALCULATIONS ---------------- */
        const totalWorkedDays = Object.keys(groupedRecords).length;
        const soapCost = totalWorkedDays > 2 ? 10 : 0;
        const totalWorkingHours = Object.values(groupedRecords).reduce((acc, curr) => {
            const netWorkingHour = curr > 8.5 ? curr - 1 : curr;
            return acc + netWorkingHour;
        }, 0);
        const totalWage = tableData.reduce((acc, curr) => acc + curr.dailyWage, 0);
        const totalFoodAllowance = tableData.reduce((acc, curr) => acc + curr.foodAllowence, 0);
        const totalAmount = totalWage + totalFoodAllowance + soapCost;
        const totalAmountInWords = (0, amountToINRWords_1.amountToINRWords)(totalAmount);
        /** ---------------- SERIAL GENERATION ---------------- */
        const serialCount = await prisma_1.default.generate_weekly_payment.count();
        const voucherNo = `${serialCount + 1}/${new Date().getFullYear()}`;
        /** ---------------- META OPTIONS ---------------- */
        const options = {
            logoUrl: "https://res.cloudinary.com/dtlwabk09/image/upload/v1762945482/rajesh-steel-concern-logo_d67ar2.png",
            authorizedSignUrl: "https://res.cloudinary.com/dtlwabk09/image/upload/v1762947667/auth-sign_rxmqle.png",
            companyName: "Rajesh Steel Concern",
        };
        /** ---------------- VOUCHER DATA ---------------- */
        const voucherCreationData = {
            voucherNo,
            labourId: labour.id,
            labourName: labour.labourName,
            phoneNumber: labour.phoneNumber ? `+91 ${labour.phoneNumber}` : "",
            dailyWage: dailyWageNum,
            totalWorkingHours: Number(totalWorkingHours.toFixed(2)),
            soapCost,
            totalWorkedDays,
            startDate: new Date(startDate).toLocaleDateString(),
            endDate: new Date(endDate).toLocaleDateString(),
            totalAmount: Number(totalAmount.toFixed(2)),
            totalAmountInWord: totalAmountInWords,
            tableContent: tableData,
            metaOptions: options,
        };
        /** ---------------- GENERATE PDF ---------------- */
        const voucherFile = await (0, generateWeeklyPaymentVoucher_1.default)(voucherCreationData);
        if (!voucherFile) {
            return (0, notImplementedError_1.default)(res, "Unable to create voucher PDF due to an internal error.");
        }
        /** ---------------- CLOUD UPLOAD ---------------- */
        const uploadAsset = (await (0, cloudUploader_1.default)(voucherFile, "labour-payment-voucher"));
        if (!(uploadAsset === null || uploadAsset === void 0 ? void 0 : uploadAsset.publicId)) {
            return (0, notImplementedError_1.default)(res, "Unable to upload voucher to cloud storage.");
        }
        /** ---------------- SAVE DATABASE ---------------- */
        const entryId = (0, uuid_1.v4)();
        const created = await prisma_1.default.generate_weekly_payment.create({
            data: {
                id: entryId,
                labourId: labour.id,
                totalHours: String(totalWorkingHours.toFixed(2)),
                startDate,
                endDate,
                totalPayment: String(totalAmount.toFixed(2)),
                paymentVoucher: uploadAsset,
            },
        });
        if (!created) {
            return (0, notImplementedError_1.default)(res, "Unable to store payment voucher record.");
        }
        /** ---------------- RESPONSE ---------------- */
        return res.status(200).json({
            success: true,
            message: "Payment voucher has been created successfully.",
            created,
        });
    }
    catch (error) {
        console.error("generatePaymentSheetCtrl error:", error);
        const message = error instanceof Error ? error.message : "Unexpected server error";
        return (0, internalServerError_1.default)(res, message);
    }
};
exports.default = generatePaymentSheetCtrl;
