"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const addDays_1 = __importDefault(require("../../../helper/summation-date/addDays"));
/* -------------------------------------------------------------------------- */
/*                               Helper Utils                                 */
/* -------------------------------------------------------------------------- */
const isValidDate = (value) => {
    const date = new Date(value);
    return !Number.isNaN(date.getTime());
};
const safeNumber = (value) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : NaN;
};
const sanitizeString = (value) => typeof value === "string" ? value.trim() : "";
/* -------------------------------------------------------------------------- */
/*                                CONTROLLER                                  */
/* -------------------------------------------------------------------------- */
const sendItemToVendorCtrl = async (req, res) => {
    try {
        /* ----------------------------- Param Parsing ----------------------------- */
        const { processId } = req.params;
        if (!processId) {
            return (0, unprocessableRes_1.default)(res, "Process ID is required.");
        }
        /* ----------------------------- Body Parsing ------------------------------ */
        const { vendorId, quantitySent, sentDate, rate, remarks, expectedDays, transportProvider, truckNumber, } = req.body;
        if (!vendorId) {
            return (0, unprocessableRes_1.default)(res, "Vendor ID is required.");
        }
        /* ----------------------------- Numeric Checks ---------------------------- */
        const normalizedQty = safeNumber(quantitySent);
        const normalizedRate = safeNumber(rate);
        const normalizedExpectedDays = safeNumber(expectedDays);
        if (!normalizedQty || normalizedQty <= 0) {
            return (0, unprocessableRes_1.default)(res, "Quantity sent must be a valid number greater than zero.");
        }
        if (Number.isNaN(normalizedRate) || normalizedRate < 0) {
            return (0, unprocessableRes_1.default)(res, "Rate must be a valid number.");
        }
        if (Number.isNaN(normalizedExpectedDays) || normalizedExpectedDays < 0) {
            return (0, unprocessableRes_1.default)(res, "Expected days must be valid.");
        }
        /* ------------------------------ Date Check ------------------------------- */
        if (!sentDate || !isValidDate(sentDate)) {
            return (0, unprocessableRes_1.default)(res, "Invalid sent date.");
        }
        const normalizedSentDate = new Date(sentDate);
        /* ----------------------------- String Fields ----------------------------- */
        const sanitizedRemarks = sanitizeString(remarks);
        const sanitizedTruck = sanitizeString(truckNumber);
        const sanitizedTransport = sanitizeString(transportProvider);
        /* --------------------------- Expected Delivery --------------------------- */
        const expectedDeliveryDate = (0, addDays_1.default)(normalizedSentDate, normalizedExpectedDays);
        if (!expectedDeliveryDate || Number.isNaN(expectedDeliveryDate.getTime())) {
            return (0, unprocessableRes_1.default)(res, "Failed to calculate expected delivery.");
        }
        /* ---------------------------- TRANSACTION -------------------------------- */
        await prisma_1.default.$transaction(async (tx) => {
            /* ---------- Process Validation ---------- */
            const process = await tx.production_process.findUnique({
                where: { id: processId },
                select: { plannedQuantity: true },
            });
            if (!process) {
                throw new Error("PROCESS_NOT_FOUND");
            }
            /* ---------- Vendor Validation ---------- */
            const vendor = await tx.users_data.findFirst({
                where: {
                    id: vendorId,
                    role: "VENDOR",
                },
                select: { id: true },
            });
            if (!vendor) {
                throw new Error("VENDOR_INVALID");
            }
            /* ---------- Total Quantity Validation ---------- */
            const existingVendorProductions = await tx.vendor_production.findMany({
                where: { processId },
                include: { sent: true },
            });
            const totalAlreadySent = existingVendorProductions.reduce((acc, vp) => {
                var _a;
                return acc +
                    ((_a = vp.sent) !== null && _a !== void 0 ? _a : []).reduce((innerAcc, s) => innerAcc + Number(s.sentQty), 0);
            }, 0);
            if (totalAlreadySent + normalizedQty > Number(process.plannedQuantity)) {
                const overflow = totalAlreadySent + normalizedQty - Number(process.plannedQuantity);
                throw new Error(`Total sent quantity would exceed planned quantity. Reduce ${overflow} Nos.`);
            }
            /* ---------- Create Vendor Production ---------- */
            const vendorProduction = await tx.vendor_production.create({
                data: {
                    processId,
                    vendorId: vendorId,
                    rate: normalizedRate,
                    expectedDays: normalizedExpectedDays,
                    calculateExpectedDate: expectedDeliveryDate,
                },
            });
            /* ---------- Create Sent Record ---------- */
            await tx.vendor_sent_record.create({
                data: {
                    vendorProductionId: vendorProduction.id,
                    sentDate: normalizedSentDate,
                    sentQty: normalizedQty,
                    remarks: sanitizedRemarks,
                    truckNumber: sanitizedTruck,
                    transportProvider: sanitizedTransport,
                },
            });
        });
        /* ------------------------------ RESPONSE ------------------------------- */
        return (0, createdRes_1.default)(res, "Vendor production record has been successfully created.");
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === "PROCESS_NOT_FOUND") {
                return (0, notFoundRes_1.default)(res, "Production process not found.");
            }
            if (error.message === "VENDOR_INVALID") {
                return (0, unprocessableRes_1.default)(res, "Vendor does not exist or role mismatch.");
            }
            if (error.message.includes("exceed")) {
                return (0, badRequestRes_1.default)(res, error.message);
            }
            return (0, internalServerError_1.default)(res, error.message);
        }
        return (0, internalServerError_1.default)(res, "Something went wrong while sending item to vendor.");
    }
};
exports.default = sendItemToVendorCtrl;
