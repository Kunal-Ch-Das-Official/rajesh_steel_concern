"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const uuid_1 = require("uuid");
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const unprocessableRes_1 = __importDefault(require("../../utils/responses/client-error/unprocessableRes"));
const cloudUploader_1 = __importDefault(require("../../helper/asset-handler/cloudUploader"));
const addNewPurchaseOrderLedger_1 = require("../../ledgers/controllers/purchase-order/addNewPurchaseOrderLedger");
const createdRes_1 = __importDefault(require("../../utils/responses/success-res/createdRes"));
/* ---------- Utility parsers / validators ---------- */
const parseDateOrThrow = (val, fieldName) => {
    const d = val instanceof Date ? val : new Date(String(val));
    if (!d || Number.isNaN(d.getTime())) {
        throw new Error(`${fieldName} is not a valid date`);
    }
    return d;
};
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
const assertNonEmptyString = (val, fieldName) => {
    const s = String(val !== null && val !== void 0 ? val : "").trim();
    if (!s)
        throw new Error(`${fieldName} is required`);
    return s;
};
/* ---------- Controller ---------- */
const newPurchaseOrderCtrl = async (req, res) => {
    var _a, _b, _c, _d;
    const { tenderId } = req.params;
    try {
        const body = req.body;
        // 1. Validate Tender
        if (!tenderId)
            return (0, unprocessableRes_1.default)(res, "Tender ID is missing.");
        const isTenderExist = await prisma_1.default.tender_documents.findUnique({
            where: { id: tenderId },
        });
        if (!isTenderExist)
            return (0, notFoundRes_1.default)(res, "Invalid tender credentials.");
        // 2. Handle Files
        const files = req.files || {};
        const loaFile = (_b = (_a = files.letter_of_acceptance) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : null;
        const poFile = (_d = (_c = files.purchase_order_docs) === null || _c === void 0 ? void 0 : _c[0]) !== null && _d !== void 0 ? _d : null;
        if (loaFile && poFile)
            return (0, badRequestRes_1.default)(res, "Upload either LOA or PO docs, not both.");
        if (!body.itemId)
            return (0, unprocessableRes_1.default)(res, "Ordered item (itemId) is required.");
        // 3. Parse JSON strings from FormData (Timeline & Consignee IDs)
        let parsedTimeline = [];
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
                parsedConsigneeIds = [];
            }
        }
        // 4. Cloud Uploads
        let uploadLoa = null;
        let uploadPo = null;
        if (loaFile) {
            uploadLoa = (await (0, cloudUploader_1.default)(loaFile, "loa-documents"));
        }
        else if (poFile) {
            uploadPo = (await (0, cloudUploader_1.default)(poFile, "po-documents"));
        }
        // 5. Prepare Prisma Payload
        const orderValueDec = parseDecimalOrThrow(body.orderValue, "orderValue");
        const payload = {
            id: (0, uuid_1.v4)(),
            tenderId: tenderId,
            itemId: body.itemId,
            orderingParty: assertNonEmptyString(body.orderingParty, "orderingParty"),
            PONumber: assertNonEmptyString(body.PONumber, "PONumber"),
            PODate: parseDateOrThrow(body.PODate, "PODate"),
            orderWeight: parseDecimalOrThrow(body.orderWeight, "orderWeight"),
            inspectionAgency: body.inspectionAgency || null,
            orderValue: orderValueDec,
            paymentTerm: assertNonEmptyString(body.paymentTerm, "paymentTerm"),
            securityDeposit: body.securityDeposit
                ? parseDecimalOrThrow(body.securityDeposit, "securityDeposit")
                : null,
            duePayment: orderValueDec,
            currentStatus: "PENDING",
            orderDeliveryStatus: "PENDING",
            letterOfAcceptance: uploadLoa,
            purchaseOrderDocs: uploadPo,
            // Store the distribution details in the JSON column
            deliveryTimelineDetails: parsedTimeline,
            updatedAt: null,
        };
        // 6. Execute Transaction
        const created = await prisma_1.default.$transaction(async (tx) => {
            return await tx.purchase_orders.create({
                data: {
                    ...payload,
                    consigneeRel: parsedConsigneeIds.length > 0
                        ? { connect: parsedConsigneeIds.map((id) => ({ id })) }
                        : undefined,
                },
                include: { itemRelation: true },
            });
        });
        // 7. Sync with Ledger
        const ledgerPayload = {
            ...created,
            orderValue: created.orderValue.toNumber(),
            securityDeposit: created.securityDeposit
                ? created.securityDeposit.toNumber()
                : null,
            duePayment: created.duePayment ? created.duePayment.toNumber() : 0,
            orderWeight: created.orderWeight.toNumber(),
            letterOfAcceptance: JSON.stringify(created.letterOfAcceptance),
            purchaseOrderDocs: created.purchaseOrderDocs,
            extendedDp: JSON.stringify(created.extendedDp),
        };
        await (0, addNewPurchaseOrderLedger_1.addNewPurchaseOrderLedger)(ledgerPayload);
        return (0, createdRes_1.default)(res, "Purchase order registered successfully.");
    }
    catch (err) {
        console.error("Critical PO Error:", err);
        const msg = err instanceof Error ? err.message : "Internal Server Error";
        return (0, badRequestRes_1.default)(res, msg);
    }
};
exports.default = newPurchaseOrderCtrl;
