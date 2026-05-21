"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../prisma"));
const unprocessableRes_1 = __importDefault(require("../../utils/responses/client-error/unprocessableRes"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const cloudUploader_1 = __importDefault(require("../../helper/asset-handler/cloudUploader"));
const cloudDestroyer_1 = __importDefault(require("../../helper/asset-handler/cloudDestroyer"));
const margePdfHandler_1 = __importDefault(require("../../helper/marge-pdf-handler/margePdfHandler"));
const NotificationService_1 = require("../../notification-engine/NotificationService");
const sendPushToUsers_1 = require("../../notification-engine/services/sendPushToUsers");
const tenderUploadCtrl = async (req, res) => {
    let globalStorageId = null;
    try {
        const { tenderNo, tenderDate, requiredItemDescription, lprDetails, consignee, } = req.body;
        const files = req.files;
        // =========================
        // ✅ VALIDATION LAYER
        // =========================
        if (!tenderNo || typeof tenderNo !== "string") {
            return (0, badRequestRes_1.default)(res, "Valid tender number is required.");
        }
        if (!tenderDate) {
            return (0, badRequestRes_1.default)(res, "Tender date is required.");
        }
        if (!requiredItemDescription) {
            return (0, badRequestRes_1.default)(res, "Item description is required.");
        }
        if (!Array.isArray(lprDetails) || lprDetails.length === 0) {
            return (0, badRequestRes_1.default)(res, "LPR details must be a non-empty array.");
        }
        if (!Array.isArray(consignee) || consignee.length === 0) {
            return (0, badRequestRes_1.default)(res, "Consignee must be a non-empty array.");
        }
        if (!files || files.length === 0) {
            return (0, badRequestRes_1.default)(res, "At least one file is required.");
        }
        // =========================
        // ✅ UNIQUE CHECK (PREVENT UPLOAD WASTE)
        // =========================
        const existingTender = await prisma_1.default.tender_documents.findUnique({
            where: { tenderNo },
            select: { id: true },
        });
        if (existingTender) {
            return (0, badRequestRes_1.default)(res, "Tender number already exists.");
        }
        // =========================
        // ✅ FILE PROCESSING
        // =========================
        const mergedFile = files.length > 1 ? await (0, margePdfHandler_1.default)(files) : files[0];
        if (!mergedFile) {
            return (0, unprocessableRes_1.default)(res, "Failed to process uploaded documents.");
        }
        // =========================
        // ✅ UPLOAD
        // =========================
        const uploadResult = await (0, cloudUploader_1.default)(mergedFile, "tender-documents");
        if (!uploadResult) {
            return (0, unprocessableRes_1.default)(res, "File upload failed.");
        }
        globalStorageId = uploadResult.publicId;
        // =========================
        // ✅ PREPARE DATA
        // =========================
        const lprData = lprDetails.map((item) => ({
            ...item,
            id: (0, uuid_1.v4)(),
        }));
        const consigneeData = consignee.map((item) => ({
            ...item,
            id: (0, uuid_1.v4)(),
        }));
        // =========================
        // ✅ FETCH EMPLOYEES
        // =========================
        const employees = await prisma_1.default.users_data.findMany({
            where: { role: "EMPLOYEE", isActive: true },
            select: { id: true, role: true },
        });
        if (!employees.length) {
            return (0, unprocessableRes_1.default)(res, "No active employees found.");
        }
        // =========================
        // ✅ TRANSACTION
        // =========================
        const tenderRecord = await prisma_1.default.$transaction(async (tx) => {
            return await tx.tender_documents.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    tenderNo,
                    tenderDate: new Date(tenderDate),
                    itemName: requiredItemDescription,
                    othersQuote: { create: lprData },
                    tenderFile: uploadResult,
                    consignee: { create: consigneeData },
                },
            });
        });
        // =========================
        // ✅ NOTIFICATIONS
        // =========================
        await NotificationService_1.NotificationService.send({
            title: "New Tender Available",
            message: `Item: ${tenderRecord.itemName}`,
            type: "INFO",
            roles: employees.map((e) => e.role),
            userIds: employees.map((e) => e.id),
        });
        await (0, sendPushToUsers_1.sendPushToUsers)(employees.map((e) => e.id), {
            title: "Rajesh Steel Concern",
            message: "New tender added. Please create costing.",
            url: "/notifications",
        });
        // =========================
        // ✅ SUCCESS
        // =========================
        return (0, successRes_1.default)(res, `Tender created successfully: ${tenderRecord.id}`);
    }
    catch (error) {
        console.error("Tender upload error:", error);
        // Cleanup uploaded file if error occurs
        if (globalStorageId) {
            await (0, cloudDestroyer_1.default)(globalStorageId);
        }
        // =========================
        // ✅ HANDLE UNIQUE ERROR (RACE CONDITION SAFE)
        // =========================
        if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002") {
            return (0, badRequestRes_1.default)(res, "Tender number already exists (duplicate request).");
        }
        return (0, internalServerError_1.default)(res, error.message || "Internal server error");
    }
};
exports.default = tenderUploadCtrl;
