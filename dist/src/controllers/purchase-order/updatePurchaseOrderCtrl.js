"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../prisma"));
const unprocessableRes_1 = __importDefault(require("../../utils/responses/client-error/unprocessableRes"));
const cloudUploader_1 = __importDefault(require("../../helper/asset-handler/cloudUploader"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const cloudDestroyer_1 = __importDefault(require("../../helper/asset-handler/cloudDestroyer"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
/* ---------- Utility parsers (Consistent with Register Ctrl) ---------- */
const parseDecimalOrThrow = (val, fieldName) => {
    const cleaned = String(val !== null && val !== void 0 ? val : "0").replace(/[^\d.-]/g, "");
    if (!cleaned || cleaned === "." || cleaned === "-") {
        throw new Error(`${fieldName} must be a valid number`);
    }
    const decimalVal = new client_1.Prisma.Decimal(cleaned);
    if (decimalVal.abs().greaterThan(99999999.99)) {
        throw new Error(`${fieldName} exceeds database limit`);
    }
    return decimalVal;
};
const parseDateOrThrow = (val, fieldName) => {
    const d = val instanceof Date ? val : new Date(String(val));
    if (!d || Number.isNaN(d.getTime())) {
        throw new Error(`${fieldName} is not a valid date`);
    }
    return d;
};
/* ---------- Controller ---------- */
const updatePurchaseOrderCtrl = async (req, res) => {
    var _a, _b;
    const { purchaseOrderId } = req.params;
    try {
        const body = req.body;
        // 1. Check existence
        const existingPO = await prisma_1.default.purchase_orders.findUnique({
            where: { id: purchaseOrderId },
            include: { consigneeRel: true },
        });
        if (!existingPO) {
            return (0, unprocessableRes_1.default)(res, "Purchase order not found.");
        }
        // 2. Parse JSON strings from FormData (Crucial for Frontend compatibility)
        let parsedTimeline = existingPO.deliveryTimelineDetails;
        if (body.deliveryTimeline) {
            try {
                parsedTimeline = JSON.parse(body.deliveryTimeline);
            }
            catch (e) {
                return (0, badRequestRes_1.default)(res, "Invalid delivery timeline format.");
            }
        }
        let parsedConsigneeIds = [];
        if (body.consigneeIds) {
            try {
                parsedConsigneeIds = JSON.parse(body.consigneeIds);
            }
            catch (e) {
                // If parsing fails, we stick to existing connections
                parsedConsigneeIds = existingPO.consigneeRel.map((c) => c.id);
            }
        }
        // 3. Handle Files
        const files = req.files || {};
        const loaFile = (_a = files.letter_of_acceptance) === null || _a === void 0 ? void 0 : _a[0];
        const poFile = (_b = files.purchase_order_docs) === null || _b === void 0 ? void 0 : _b[0];
        if (loaFile && poFile) {
            return (0, badRequestRes_1.default)(res, "Upload either LOA or PO docs, not both.");
        }
        let loaUpload = null;
        let poUpload = null;
        if (loaFile) {
            loaUpload = (await (0, cloudUploader_1.default)(loaFile, "loa-documents"));
        }
        if (poFile) {
            poUpload = (await (0, cloudUploader_1.default)(poFile, "po-documents"));
        }
        // 4. Execute Transaction
        await prisma_1.default.$transaction(async (tx) => {
            var _a, _b, _c, _d, _e;
            await tx.purchase_orders.update({
                where: { id: purchaseOrderId },
                data: {
                    orderingParty: (_a = body.orderingParty) !== null && _a !== void 0 ? _a : existingPO.orderingParty,
                    PONumber: (_b = body.PONumber) !== null && _b !== void 0 ? _b : existingPO.PONumber,
                    PODate: body.PODate
                        ? parseDateOrThrow(body.PODate, "PODate")
                        : existingPO.PODate,
                    orderWeight: body.orderWeight
                        ? parseDecimalOrThrow(body.orderWeight, "orderWeight")
                        : existingPO.orderWeight,
                    inspectionAgency: (_c = body.inspectionAgency) !== null && _c !== void 0 ? _c : existingPO.inspectionAgency,
                    orderValue: body.orderValue
                        ? parseDecimalOrThrow(body.orderValue, "orderValue")
                        : existingPO.orderValue,
                    paymentTerm: (_d = body.paymentTerm) !== null && _d !== void 0 ? _d : existingPO.paymentTerm,
                    securityDeposit: body.securityDeposit !== undefined
                        ? parseDecimalOrThrow(body.securityDeposit, "securityDeposit")
                        : existingPO.securityDeposit,
                    itemId: (_e = body.itemId) !== null && _e !== void 0 ? _e : existingPO.itemId,
                    // Update the JSON timeline
                    deliveryTimelineDetails: parsedTimeline,
                    // Update Files only if new ones were uploaded
                    letterOfAcceptance: loaUpload
                        ? loaUpload
                        : existingPO.letterOfAcceptance,
                    purchaseOrderDocs: poUpload
                        ? poUpload
                        : existingPO.purchaseOrderDocs,
                    // Sync many-to-many/one-to-many relations with Consignees
                    consigneeRel: body.consigneeIds
                        ? {
                            set: [], // Clear existing connections
                            connect: parsedConsigneeIds.map((id) => ({ id })), // Connect new list
                        }
                        : undefined,
                },
            });
        });
        // 5. Cleanup Old Cloud Files (Post-Transaction)
        if (loaUpload && existingPO.letterOfAcceptance) {
            const oldLoa = existingPO.letterOfAcceptance;
            if (oldLoa === null || oldLoa === void 0 ? void 0 : oldLoa.publicId)
                await (0, cloudDestroyer_1.default)(oldLoa.publicId);
        }
        if (poUpload && existingPO.purchaseOrderDocs) {
            const oldPo = existingPO.purchaseOrderDocs;
            if (oldPo === null || oldPo === void 0 ? void 0 : oldPo.publicId)
                await (0, cloudDestroyer_1.default)(oldPo.publicId);
        }
        return (0, successRes_1.default)(res, "Purchase order updated successfully.");
    }
    catch (error) {
        // Rollback uploaded files if DB logic fails
        // (Implement your specific rollback if loaUpload/poUpload exist)
        console.error("Update Error:", error);
        const msg = error instanceof Error ? error.message : "Internal Server Error";
        return (0, internalServerError_1.default)(res, msg);
    }
};
exports.default = updatePurchaseOrderCtrl;
