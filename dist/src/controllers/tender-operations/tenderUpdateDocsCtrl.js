"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const cloudDestroyer_1 = __importDefault(require("../../helper/asset-handler/cloudDestroyer"));
const cloudUploader_1 = __importDefault(require("../../helper/asset-handler/cloudUploader"));
const margePdfHandler_1 = __importDefault(require("../../helper/marge-pdf-handler/margePdfHandler"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const unprocessableRes_1 = __importDefault(require("../../utils/responses/client-error/unprocessableRes"));
const tenderUpdateDocsCtrl = async (req, res) => {
    const { docs_id } = req.params;
    const { requiredItemDescription, tenderNo, tenderDate, } = req.body;
    const files = req.files;
    try {
        // ✅ Check if document exists
        const existingDoc = await prisma_1.default.tender_documents.findUnique({
            where: { id: docs_id },
            include: { costings: true },
        });
        if (!existingDoc) {
            return (0, notFoundRes_1.default)(res, "Requested document does not exist.");
        }
        if (existingDoc.costings[0].isApproved === true)
            return (0, unprocessableRes_1.default)(res, "Requested item can't be edit or change, It has been approved by directors");
        let uploadRes = null;
        // ✅ Determine new item name
        const newItemName = requiredItemDescription || existingDoc.itemName;
        const newTenderNo = tenderNo || existingDoc.tenderNo;
        const newTenderDate = tenderDate || existingDoc.tenderDate;
        // ✅ Determine if file(s) provided
        if (files && files.length > 0) {
            // Destroy previous uploaded file
            const prevTenderFile = existingDoc.tenderFile;
            if (prevTenderFile === null || prevTenderFile === void 0 ? void 0 : prevTenderFile.publicId) {
                await (0, cloudDestroyer_1.default)(prevTenderFile.publicId);
            }
            if (files.length === 1) {
                // 🔹 Single File Upload
                uploadRes = await (0, cloudUploader_1.default)(files[0], "tender-documents").catch((err) => {
                    console.error("Error uploading single file:", err.message);
                    return null;
                });
            }
            else if (files.length > 1) {
                // 🔹 Merge Multiple PDFs before uploading
                const mergedFile = await (0, margePdfHandler_1.default)(files);
                if (mergedFile) {
                    uploadRes = await (0, cloudUploader_1.default)(mergedFile, "tender-documents").catch((err) => {
                        console.error("Error uploading merged file:", err.message);
                        return null;
                    });
                }
                else {
                    console.error("Failed to merge files — skipping upload.");
                }
            }
        }
        // ✅ Update the document in Prisma
        // Build update payload conditionally to avoid assigning `null` into JSON field
        const updateData = {
            itemName: newItemName,
            tenderNo: newTenderNo,
            tenderDate: newTenderDate,
        };
        if (uploadRes !== null) {
            updateData.tenderFile = uploadRes;
            updateData.updatedAt = new Date();
        }
        const updatedDoc = await prisma_1.default.tender_documents.update({
            where: { id: docs_id },
            data: updateData,
        });
        if (!updatedDoc) {
            return (0, notImplementedError_1.default)(res, "Unable to update due to some technical error, Please try again later.");
        }
        // ✅ Send success response
        (0, successRes_1.default)(res, "Tender document updated successfully.");
    }
    catch (error) {
        console.error("Error updating tender document:", error);
        (0, internalServerError_1.default)(res, error.message ||
            "Internal server error while updating tender document.");
    }
};
exports.default = tenderUpdateDocsCtrl;
