"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fileUploader_1 = __importDefault(require("../../middleware/multer/fileUploader"));
const releaseInspectionCallCtrl_1 = __importDefault(require("../../controllers/inspection/inspection-call/releaseInspectionCallCtrl"));
const fetchInspectionCallDetailsCtrl_1 = __importDefault(require("../../controllers/inspection/inspection-call/fetchInspectionCallDetailsCtrl"));
const uploadInspectionDocumentCtrl_1 = __importDefault(require("../../controllers/inspection/inspection-process/uploadInspectionDocumentCtrl"));
const inspectionRouter = (0, express_1.Router)();
inspectionRouter.post("/inspection-call/:purchaseOrderId", fileUploader_1.default.array("inspection_call_docs", 10), releaseInspectionCallCtrl_1.default);
inspectionRouter.get("/fetch-inspection-details", fetchInspectionCallDetailsCtrl_1.default);
inspectionRouter.post("/upload-inspection-documents/:inspectionProcessId", fileUploader_1.default.array("inspection_requirements", 10), uploadInspectionDocumentCtrl_1.default);
exports.default = inspectionRouter;
