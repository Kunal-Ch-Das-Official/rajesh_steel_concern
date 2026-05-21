"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const uuid_1 = require("uuid");
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
/* -------------------------------------------------------------------------- */
/* Helpers */
/* -------------------------------------------------------------------------- */
const parseNumber = (value) => {
    if (value === undefined || value === null || value === "")
        return 0;
    const num = Number(value);
    if (!Number.isFinite(num))
        return NaN;
    return num;
};
const isValidDate = (value) => {
    if (!value)
        return false;
    const date = new Date(value);
    return !Number.isNaN(date.getTime());
};
/* -------------------------------------------------------------------------- */
/* Controller */
/* -------------------------------------------------------------------------- */
const addReceiptRecordCtrl = async (req, res) => {
    const { productionId, sentId } = req.params;
    if (!productionId || !sentId) {
        return (0, badRequestRes_1.default)(res, "Production ID and Sent ID are required.");
    }
    const { receivedDate, receivedQty, rejectedQty, remarks, truckNumber, transportProvider, } = req.body;
    /* ---------------- Validate Date ---------------- */
    if (!isValidDate(receivedDate)) {
        return (0, badRequestRes_1.default)(res, "Invalid received date.");
    }
    const parsedReceivedDate = new Date(receivedDate);
    /* ---------------- Validate Quantity ---------------- */
    const normalizedReceivedQty = parseNumber(receivedQty);
    const normalizedRejectedQty = parseNumber(rejectedQty);
    if (!Number.isFinite(normalizedReceivedQty) || normalizedReceivedQty <= 0) {
        return (0, badRequestRes_1.default)(res, "Received quantity must be greater than 0.");
    }
    if (!Number.isFinite(normalizedRejectedQty) || normalizedRejectedQty < 0) {
        return (0, badRequestRes_1.default)(res, "Rejected quantity cannot be negative.");
    }
    if (normalizedRejectedQty > normalizedReceivedQty) {
        return (0, badRequestRes_1.default)(res, "Rejected quantity cannot exceed received quantity.");
    }
    try {
        await prisma_1.default.$transaction(async (tx) => {
            /* ---------------- Fetch Vendor Production ---------------- */
            var _a, _b, _c, _d;
            const vendorProduction = await tx.vendor_production.findUnique({
                where: { id: productionId },
                select: {
                    id: true,
                    status: true,
                    vendorRef: {
                        select: {
                            fullName: true,
                        },
                    },
                    productionProcessRel: {
                        select: {
                            consigneeWiseProductionRecord: {
                                include: {
                                    productionRecordRel: {
                                        select: {
                                            catalogueId: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            });
            if (!vendorProduction) {
                throw new Error("VENDOR_PRODUCTION_NOT_FOUND");
            }
            const productCatalogueId = vendorProduction.productionProcessRel.consigneeWiseProductionRecord
                .productionRecordRel.catalogueId;
            if (!productCatalogueId) {
                throw new Error("PRODUCT_NOT_LINKED");
            }
            /* ---------------- Fetch Sent Record ---------------- */
            const sentRecord = await tx.vendor_sent_record.findUnique({
                where: { id: sentId },
                select: {
                    id: true,
                    vendorProductionId: true,
                    sentQty: true,
                },
            });
            if (!sentRecord) {
                throw new Error("SENT_RECORD_NOT_FOUND");
            }
            if (sentRecord.vendorProductionId !== productionId) {
                throw new Error("SENT_RECORD_MISMATCH");
            }
            const sentQty = Number(sentRecord.sentQty);
            /* ---------------- Calculate Total Received for this specific Sent Batch ---------------- */
            const currentBatchAgg = await tx.vendor_receipt.aggregate({
                where: { sentId },
                _sum: {
                    receivedQty: true,
                },
            });
            const totalReceivedForBatch = (_a = currentBatchAgg._sum.receivedQty) !== null && _a !== void 0 ? _a : 0;
            // Prevent over-receiving against the specific dispatch (Sent Record)
            if (totalReceivedForBatch + normalizedReceivedQty > sentQty) {
                throw new Error("RECEIVED_QTY_EXCEEDS_SENT");
            }
            /* ---------------- Ensure Stock Record Exists ---------------- */
            const stock = await tx.produced_item_stock.findUnique({
                where: { productId: productCatalogueId },
                select: { id: true },
            });
            if (!stock) {
                throw new Error("STOCK_NOT_FOUND");
            }
            /* ---------------- Create Receipt Record ---------------- */
            await tx.vendor_receipt.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    vendorProductionId: productionId,
                    sentId,
                    receivedDate: parsedReceivedDate,
                    receivedQty: normalizedReceivedQty,
                    rejectedQty: normalizedRejectedQty,
                    remarks: remarks || "Not available",
                    truckNumber: (truckNumber === null || truckNumber === void 0 ? void 0 : truckNumber.trim()) || null,
                    transportProvider: (transportProvider === null || transportProvider === void 0 ? void 0 : transportProvider.trim()) || null,
                },
            });
            /* ---------------- Update Inventory Stock ---------------- */
            const updatedStock = await tx.produced_item_stock.update({
                where: { productId: productCatalogueId },
                data: {
                    availableQtyNos: {
                        increment: normalizedReceivedQty,
                    },
                    totalRejectedQty: {
                        increment: normalizedRejectedQty,
                    },
                },
                select: { id: true },
            });
            /* ---------------- Ready Stock Activity Log ---------------- */
            await tx.ready_stock_activity_history.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    activityType: "VENDOR_ENTRY",
                    producedItemStockId: updatedStock.id,
                    activityQtyNos: normalizedReceivedQty,
                    activityQtyRejectionNos: normalizedRejectedQty,
                    itemMovedFrom: vendorProduction.vendorRef.fullName,
                    itemMovedTo: (remarks === null || remarks === void 0 ? void 0 : remarks.trim()) || null,
                },
            });
            /* ---------------- Status Automation Logic ---------------- */
            // 1. Get total sent across ALL batches for this production
            const totalSentAgg = await tx.vendor_sent_record.aggregate({
                where: { vendorProductionId: productionId },
                _sum: { sentQty: true },
            });
            // 2. Get total received + rejected across ALL receipts for this production
            const totalReceiptAgg = await tx.vendor_receipt.aggregate({
                where: { vendorProductionId: productionId },
                _sum: {
                    receivedQty: true,
                    rejectedQty: true,
                },
            });
            const overallSent = (_b = totalSentAgg._sum.sentQty) !== null && _b !== void 0 ? _b : 0;
            const overallReceived = (_c = totalReceiptAgg._sum.receivedQty) !== null && _c !== void 0 ? _c : 0;
            const overallRejected = (_d = totalReceiptAgg._sum.rejectedQty) !== null && _d !== void 0 ? _d : 0;
            const totalProcessed = overallReceived + overallRejected;
            let targetStatus = "PARTIALLY_RECEIVED";
            // If Dispatched (Sent) is covered by In-Hand (Received) + Anomaly (Rejected)
            if (totalProcessed >= overallSent && overallSent > 0) {
                targetStatus = "CLOSED";
            }
            // Update the main production record status
            await tx.vendor_production.update({
                where: { id: productionId },
                data: { status: targetStatus },
            });
        });
        return (0, successRes_1.default)(res, "Vendor receipt record has been successfully created and production status updated.");
    }
    catch (error) {
        if (!(error instanceof Error)) {
            return (0, internalServerError_1.default)(res, "Unexpected error occurred.");
        }
        switch (error.message) {
            case "VENDOR_PRODUCTION_NOT_FOUND":
                return (0, notFoundRes_1.default)(res, "Vendor production record not found.");
            case "SENT_RECORD_NOT_FOUND":
                return (0, notFoundRes_1.default)(res, "Sent record not found.");
            case "STOCK_NOT_FOUND":
                return (0, notFoundRes_1.default)(res, "Produced item stock record not found.");
            case "SENT_RECORD_MISMATCH":
                return (0, badRequestRes_1.default)(res, "Sent record does not belong to this production.");
            case "RECEIVED_QTY_EXCEEDS_SENT":
                return (0, badRequestRes_1.default)(res, "Receiving quantity exceeds sent quantity for this batch.");
            case "PRODUCT_NOT_LINKED":
                return (0, internalServerError_1.default)(res, "Product catalogue is not linked properly.");
            default:
                console.error("addReceiptRecordCtrl Error:", error);
                return (0, internalServerError_1.default)(res, "Something went wrong. Please try again later.");
        }
    }
};
exports.default = addReceiptRecordCtrl;
