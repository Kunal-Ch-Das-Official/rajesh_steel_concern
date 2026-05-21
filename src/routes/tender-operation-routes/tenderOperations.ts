import { Router } from "express";
import fileUploader from "../../middleware/multer/fileUploader";
import tenderUploadCtrl from "../../controllers/tender-operations/tenderUploadCtrl";
import getTenderDocsCtrl from "../../controllers/tender-operations/getTenderDocsCtrl";
import delOneTenderDocsPermtCtrl from "../../controllers/tender-operations/permanent-remove/delOneTenderDocsPermtCtrl";
import delOneTenderDocsTempCtrl from "../../controllers/tender-operations/temporary-remove/delOneTenderDocsTempCtrl";
import delManyTenderDocsTempCtrl from "../../controllers/tender-operations/temporary-remove/delManyTenderDocsTempCtrl";
import delManyTenderDocsPermtCtrl from "../../controllers/tender-operations/permanent-remove/delManyTenderDocsPermtCtrl";
import tenderUpdateDocsCtrl from "../../controllers/tender-operations/tenderUpdateDocsCtrl";
import updateOthersLprCtrl from "../../controllers/tender-operations/local-purchase-request/updateOthersLprCtrl";
import delOthersLPRTempCtrl from "../../controllers/tender-operations/local-purchase-request/delOthersLPRTempCtrl";
import delOthersLPRPermtCtrl from "../../controllers/tender-operations/local-purchase-request/delOthersLPRPermtCtrl";
import updateConsigneeCtrl from "../../controllers/tender-operations/consignee/updateConsigneeCtrl";
import delConsigneeTempCtrl from "../../controllers/tender-operations/consignee/delConsigneeTempCtrl";
import delConsigneePermtCtrl from "../../controllers/tender-operations/consignee/delConsigneePermtCtrl";
import getConsigneeDataCtrl from "../../controllers/tender-operations/consignee/getConsigneeDataCtrl";
// import delManyTenderDocsPermtCtrl from "../../controllers/tender-operations/permanent-remove/delManyTenderDocsPermtCtrl";

const tenderOperationRouter = Router();

tenderOperationRouter.post(
  "/documents",
  fileUploader.array("tender_document", 5),
  tenderUploadCtrl
);

tenderOperationRouter.get("/documents", getTenderDocsCtrl);

tenderOperationRouter.get("/documents/:document_id", getTenderDocsCtrl);

tenderOperationRouter.patch("/documents/:docs_id", tenderUpdateDocsCtrl);

// Temporary remove one
tenderOperationRouter.delete(
  "/remove-document/temporary/:docsId",
  delOneTenderDocsTempCtrl
);

// Temporary remove Many
tenderOperationRouter.delete(
  "/remove-document/temporary",
  delManyTenderDocsTempCtrl
);

// Permanent Remove One
tenderOperationRouter.delete(
  "/remove-document/permanent/:docs_id",
  delOneTenderDocsPermtCtrl
);

// Permanent Remove Many
tenderOperationRouter.delete(
  "/remove-document/permanent",
  delManyTenderDocsPermtCtrl
);

tenderOperationRouter.patch(
  "/update-document/:docs_id",
  fileUploader.array("tender_document", 4),
  tenderUpdateDocsCtrl
);

tenderOperationRouter.patch("/update-others-lpr", updateOthersLprCtrl);

tenderOperationRouter.delete(
  "/remove-others-lpr/temporary",
  delOthersLPRTempCtrl
);
tenderOperationRouter.delete(
  "/remove-others-lpr/permanently",
  delOthersLPRPermtCtrl
);

// Consignee Operations
tenderOperationRouter.get("/consignee-details", getConsigneeDataCtrl);

tenderOperationRouter.get(
  "/consignee-details/consigneeId",
  getConsigneeDataCtrl
);

tenderOperationRouter.patch("/update/consignee-details", updateConsigneeCtrl);

tenderOperationRouter.delete(
  "/remove/consignee-details/temporary",
  delConsigneeTempCtrl
);

tenderOperationRouter.delete(
  "/remove/consignee-details/permanent",
  delConsigneePermtCtrl
);

export default tenderOperationRouter;
