"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fileUploader_1 = __importDefault(require("../../middleware/multer/fileUploader"));
const tenderUploadCtrl_1 = __importDefault(require("../../controllers/tender-operations/tenderUploadCtrl"));
const getTenderDocsCtrl_1 = __importDefault(require("../../controllers/tender-operations/getTenderDocsCtrl"));
const delOneTenderDocsPermtCtrl_1 = __importDefault(require("../../controllers/tender-operations/permanent-remove/delOneTenderDocsPermtCtrl"));
const delOneTenderDocsTempCtrl_1 = __importDefault(require("../../controllers/tender-operations/temporary-remove/delOneTenderDocsTempCtrl"));
const delManyTenderDocsTempCtrl_1 = __importDefault(require("../../controllers/tender-operations/temporary-remove/delManyTenderDocsTempCtrl"));
const delManyTenderDocsPermtCtrl_1 = __importDefault(require("../../controllers/tender-operations/permanent-remove/delManyTenderDocsPermtCtrl"));
const tenderUpdateDocsCtrl_1 = __importDefault(require("../../controllers/tender-operations/tenderUpdateDocsCtrl"));
const updateOthersLprCtrl_1 = __importDefault(require("../../controllers/tender-operations/local-purchase-request/updateOthersLprCtrl"));
const delOthersLPRTempCtrl_1 = __importDefault(require("../../controllers/tender-operations/local-purchase-request/delOthersLPRTempCtrl"));
const delOthersLPRPermtCtrl_1 = __importDefault(require("../../controllers/tender-operations/local-purchase-request/delOthersLPRPermtCtrl"));
const updateConsigneeCtrl_1 = __importDefault(require("../../controllers/tender-operations/consignee/updateConsigneeCtrl"));
const delConsigneeTempCtrl_1 = __importDefault(require("../../controllers/tender-operations/consignee/delConsigneeTempCtrl"));
const delConsigneePermtCtrl_1 = __importDefault(require("../../controllers/tender-operations/consignee/delConsigneePermtCtrl"));
const getConsigneeDataCtrl_1 = __importDefault(require("../../controllers/tender-operations/consignee/getConsigneeDataCtrl"));
// import delManyTenderDocsPermtCtrl from "../../controllers/tender-operations/permanent-remove/delManyTenderDocsPermtCtrl";
const tenderOperationRouter = (0, express_1.Router)();
tenderOperationRouter.post("/documents", fileUploader_1.default.array("tender_document", 5), tenderUploadCtrl_1.default);
tenderOperationRouter.get("/documents", getTenderDocsCtrl_1.default);
tenderOperationRouter.get("/documents/:document_id", getTenderDocsCtrl_1.default);
tenderOperationRouter.patch("/documents/:docs_id", tenderUpdateDocsCtrl_1.default);
// Temporary remove one
tenderOperationRouter.delete("/remove-document/temporary/:docsId", delOneTenderDocsTempCtrl_1.default);
// Temporary remove Many
tenderOperationRouter.delete("/remove-document/temporary", delManyTenderDocsTempCtrl_1.default);
// Permanent Remove One
tenderOperationRouter.delete("/remove-document/permanent/:docs_id", delOneTenderDocsPermtCtrl_1.default);
// Permanent Remove Many
tenderOperationRouter.delete("/remove-document/permanent", delManyTenderDocsPermtCtrl_1.default);
tenderOperationRouter.patch("/update-document/:docs_id", fileUploader_1.default.array("tender_document", 4), tenderUpdateDocsCtrl_1.default);
tenderOperationRouter.patch("/update-others-lpr", updateOthersLprCtrl_1.default);
tenderOperationRouter.delete("/remove-others-lpr/temporary", delOthersLPRTempCtrl_1.default);
tenderOperationRouter.delete("/remove-others-lpr/permanently", delOthersLPRPermtCtrl_1.default);
// Consignee Operations
tenderOperationRouter.get("/consignee-details", getConsigneeDataCtrl_1.default);
tenderOperationRouter.get("/consignee-details/consigneeId", getConsigneeDataCtrl_1.default);
tenderOperationRouter.patch("/update/consignee-details", updateConsigneeCtrl_1.default);
tenderOperationRouter.delete("/remove/consignee-details/temporary", delConsigneeTempCtrl_1.default);
tenderOperationRouter.delete("/remove/consignee-details/permanent", delConsigneePermtCtrl_1.default);
exports.default = tenderOperationRouter;
