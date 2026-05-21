"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const prisma_1 = __importDefault(require("../../../prisma"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const cloudUploader_1 = __importDefault(require("../../../helper/asset-handler/cloudUploader"));
// Optional: central config
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg"];
const releaseInspectionCallCtrl = async (req, res) => {
    const { purchaseOrderId } = req.params;
    const files = req.files;
    const { inspectionDate, callReleaseDate } = req.body;
    try {
        // ✅ Validate purchaseOrderId
        if (!purchaseOrderId) {
            return (0, badRequestRes_1.default)(res, "Purchase order id is required.");
        }
        // ✅ Validate & parse dates
        let parsedSubmitDate = null;
        let parsedInspectionDate = null;
        if (callReleaseDate) {
            const date = new Date(callReleaseDate);
            if (isNaN(date.getTime())) {
                return (0, badRequestRes_1.default)(res, "Invalid submit date.");
            }
            parsedSubmitDate = date;
        }
        if (inspectionDate) {
            const date = new Date(inspectionDate);
            if (isNaN(date.getTime())) {
                return (0, badRequestRes_1.default)(res, "Invalid inspection date.");
            }
            parsedInspectionDate = date;
        }
        // ✅ Logical validation
        if (parsedSubmitDate &&
            parsedInspectionDate &&
            parsedInspectionDate < parsedSubmitDate) {
            return (0, badRequestRes_1.default)(res, "Inspection date cannot be before submit date.");
        }
        // ✅ Validate files
        if (files && files.length > 0) {
            for (const file of files) {
                if (file.size > MAX_FILE_SIZE) {
                    return (0, badRequestRes_1.default)(res, `File ${file.originalname} exceeds 5MB limit.`);
                }
                if (!ALLOWED_TYPES.includes(file.mimetype)) {
                    return (0, badRequestRes_1.default)(res, `Invalid file type for ${file.originalname}.`);
                }
            }
        }
        // ✅ Check PO existence
        const purchaseOrder = await prisma_1.default.purchase_orders.findUnique({
            where: { id: purchaseOrderId },
            include: { inspectionCall: true },
        });
        if (!purchaseOrder) {
            return (0, notFoundRes_1.default)(res, "Purchase Order not found.");
        }
        const inspectionCount = purchaseOrder.inspectionCall.length;
        // ✅ Upload files in parallel
        let inspectionCallDocs = [];
        if (files && files.length > 0) {
            const uploads = await Promise.allSettled(files.map((file) => (0, cloudUploader_1.default)(file, "inspection-call-docs")));
            inspectionCallDocs = uploads
                .filter((res) => res.status === "fulfilled" && !!res.value)
                .map((res) => ({
                accessUrl: res.value.accessUrl,
                publicId: res.value.publicId,
            }));
        }
        // ✅ DB Transaction
        const result = await prisma_1.default.$transaction(async (tx) => {
            const callRecord = await tx.inspection_call.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    callType: inspectionCount === 0 ? "INSPECTION_CALL" : "RE_INSPECTION_CALL",
                    purchaseOrderId,
                    submittedAt: parsedSubmitDate,
                    inspectionDate: parsedInspectionDate,
                    isCallUpload: inspectionCallDocs.length > 0,
                    callDocument: inspectionCallDocs.length > 0 ? inspectionCallDocs : undefined,
                },
            });
            await tx.inspection_process.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    inspectionCallId: callRecord.id,
                    inspectionStatus: "PENDING",
                    inspectionResultStatus: "NOT_DONE_YET",
                    inspectionDate: parsedInspectionDate,
                },
            });
            return callRecord;
        });
        return (0, createdRes_1.default)(res, "Inspection call created successfully.");
    }
    catch (error) {
        console.error("❌ releaseInspectionCallCtrl error:", error);
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong. Please try again later.");
    }
};
exports.default = releaseInspectionCallCtrl;
