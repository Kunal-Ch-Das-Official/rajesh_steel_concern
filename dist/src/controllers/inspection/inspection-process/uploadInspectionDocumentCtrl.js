"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const cloudUploader_1 = __importDefault(require("../../../helper/asset-handler/cloudUploader"));
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg"];
const uploadInspectionDocumentCtrl = async (req, res) => {
    try {
        const { inspectionProcessId } = req.params;
        const files = req.files;
        const documentNames = req.body.documentNames;
        if (!inspectionProcessId) {
            return (0, badRequestRes_1.default)(res, "inspectionProcessId is required");
        }
        if (!files || files.length === 0) {
            return (0, badRequestRes_1.default)(res, "No files uploaded");
        }
        // ✅ Check process exists
        const process = await prisma_1.default.inspection_process.findUnique({
            where: { id: inspectionProcessId },
        });
        if (!process) {
            return (0, unprocessableRes_1.default)(res, "Inspection process does not exist.");
        }
        // ✅ Validate files
        for (const file of files) {
            if (file.size > MAX_FILE_SIZE) {
                return (0, badRequestRes_1.default)(res, `File ${file.originalname} exceeds 20MB limit.`);
            }
            if (!ALLOWED_TYPES.includes(file.mimetype)) {
                return (0, badRequestRes_1.default)(res, `Invalid file type for ${file.originalname}.`);
            }
        }
        // ✅ Upload files
        const uploads = await Promise.allSettled(files.map((file) => (0, cloudUploader_1.default)(file, "inspection-requirement")));
        const uploadedDocs = uploads
            .map((res, index) => {
            if (res.status === "fulfilled" && res.value) {
                return {
                    documentName: Array.isArray(documentNames)
                        ? documentNames[index]
                        : documentNames || files[index].originalname,
                    accessUrl: res.value.accessUrl,
                    publicId: res.value.publicId,
                    inspectionProcessId,
                };
            }
            return null;
        })
            .filter(Boolean);
        // ✅ Save into DB (create many records)
        await prisma_1.default.inspection_documents.createMany({
            data: uploadedDocs,
        });
        return (0, successRes_1.default)(res, "Documents uploaded successfully");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again or contact support.");
    }
};
exports.default = uploadInspectionDocumentCtrl;
