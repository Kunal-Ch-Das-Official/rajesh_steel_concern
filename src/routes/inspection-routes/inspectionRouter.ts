import { Router } from "express";
import fileUploader from "../../middleware/multer/fileUploader";
import releaseInspectionCallCtrl from "../../controllers/inspection/inspection-call/releaseInspectionCallCtrl";
import fetchInspectionCallDetailsCtrl from "../../controllers/inspection/inspection-call/fetchInspectionCallDetailsCtrl";
import uploadInspectionDocumentCtrl from "../../controllers/inspection/inspection-process/uploadInspectionDocumentCtrl";

const inspectionRouter = Router();

inspectionRouter.post(
  "/inspection-call/:purchaseOrderId",
  fileUploader.array("inspection_call_docs", 10),
  releaseInspectionCallCtrl,
);

inspectionRouter.get(
  "/fetch-inspection-details",
  fetchInspectionCallDetailsCtrl,
);

inspectionRouter.post(
  "/upload-inspection-documents/:inspectionProcessId",
  fileUploader.array("inspection_requirements", 10),
  uploadInspectionDocumentCtrl,
);

export default inspectionRouter;
