"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const resendItemToVendorCtrl = async (req, res) => {
    try {
        /* ----------------------------- Param Validation ----------------------------- */
        const vendorProductionId = req.params.vendorProductionId;
        if (!vendorProductionId || typeof vendorProductionId !== "string") {
            return (0, unprocessableRes_1.default)(res, "Vendor production process id is required to proceed.");
        }
        /* ----------------------------- Body Extraction ----------------------------- */
        const { sentDate, sentQty, remarks, truckNumber, transportProvider } = req.body;
        /* ----------------------------- Field Validation ----------------------------- */
        if (sentDate === undefined ||
            sentQty === undefined ||
            !truckNumber ||
            !transportProvider) {
            return (0, unprocessableRes_1.default)(res, "All required fields must be provided.");
        }
        const numericQty = Number(sentQty);
        if (Number.isNaN(numericQty) || numericQty <= 0) {
            return (0, badRequestRes_1.default)(res, "Sent quantity must be a valid number greater than 0.");
        }
        const parsedDate = new Date(sentDate);
        if (Number.isNaN(parsedDate.getTime())) {
            return (0, badRequestRes_1.default)(res, "Invalid sent date provided.");
        }
        /* ----------------------------- Transaction Start ---------------------------- */
        const result = await prisma_1.default.$transaction(async (tx) => {
            var _a, _b;
            const vendorRecord = await tx.vendor_production.findUnique({
                where: { id: vendorProductionId },
                include: {
                    sent: true,
                    productionProcessRel: {
                        select: {
                            plannedQuantity: true,
                        },
                    },
                },
            });
            if (!vendorRecord) {
                throw new Error("NOT_FOUND_VENDOR");
            }
            if (!vendorRecord.productionProcessRel) {
                throw new Error("MISSING_PROCESS_REL");
            }
            const plannedQty = Number(vendorRecord.productionProcessRel.plannedQuantity);
            /* ----------------------------- Qty Validation ----------------------------- */
            if (numericQty > plannedQty) {
                throw new Error(`Sent quantity (${numericQty})Nos cannot exceed planned quantity (${plannedQty})Nos.`);
            }
            const totalSent = ((_a = vendorRecord.sent) !== null && _a !== void 0 ? _a : []).reduce((acc, item) => acc + Number(item.sentQty), 0);
            if (totalSent + numericQty > plannedQty) {
                const toReduce = totalSent + numericQty - plannedQty;
                throw new Error(`Total sent quantity will become (${totalSent + numericQty})Nos which exceeds planned quantity (${plannedQty})Nos. Reduce ${toReduce}Nos to proceed.`);
            }
            /* ----------------------------- Create Record ----------------------------- */
            const newRecord = await tx.vendor_sent_record.create({
                data: {
                    vendorProductionId,
                    sentDate: parsedDate,
                    sentQty: numericQty,
                    remarks: (_b = remarks === null || remarks === void 0 ? void 0 : remarks.trim()) !== null && _b !== void 0 ? _b : "",
                    truckNumber: truckNumber.trim(),
                    transportProvider: transportProvider.trim(),
                },
            });
            return newRecord;
        });
        if (!result) {
            return (0, notImplementedError_1.default)(res, "Vendor sent record could not be created.");
        }
        return (0, createdRes_1.default)(res, "New sent record has been created for vendor");
    }
    catch (error) {
        /* ----------------------------- Error Mapping ----------------------------- */
        if (error instanceof Error) {
            if (error.message === "NOT_FOUND_VENDOR") {
                return (0, notFoundRes_1.default)(res, "Vendor production record was not found.");
            }
            if (error.message === "MISSING_PROCESS_REL") {
                return (0, notImplementedError_1.default)(res, "Production process relation missing for vendor record.");
            }
            if (error.message.includes("quantity") ||
                error.message.includes("Sent")) {
                return (0, badRequestRes_1.default)(res, error.message);
            }
            return (0, internalServerError_1.default)(res, error.message);
        }
        return (0, internalServerError_1.default)(res, "Something went wrong, please try again later.");
    }
};
exports.default = resendItemToVendorCtrl;
