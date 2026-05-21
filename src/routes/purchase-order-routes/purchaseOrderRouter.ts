import { Router } from "express";
import fileUploader from "../../middleware/multer/fileUploader";
import newPurchaseOrderCtrl from "../../controllers/purchase-order/newPurchaseOrderCtrl";
import getPurchaseOrderCtrl from "../../controllers/purchase-order/getPurchaseOrderCtrl";
import updatePurchaseOrderCtrl from "../../controllers/purchase-order/updatePurchaseOrderCtrl";
import delSinglePurchaseOrderPermtCtrl from "../../controllers/purchase-order/delSinglePurchaseOrderPermtCtrl";
import createDispatchCtrl from "../../controllers/production-records/product-dispatch/createDispatchCtrl";




const purchaseOrderRouter = Router();

purchaseOrderRouter.post(
  "/upload-new/:tenderId",
  fileUploader.fields([
    { name: "purchase_order_docs", maxCount: 1 },
    { name: "letter_of_acceptance", maxCount: 1 },
  ]),
  newPurchaseOrderCtrl,
);

purchaseOrderRouter.get("/fetch", getPurchaseOrderCtrl);
purchaseOrderRouter.get("/fetch/:poId", getPurchaseOrderCtrl);

purchaseOrderRouter.patch(
  "/update-order/:purchaseOrderId",
  fileUploader.fields([
    { name: "purchase_order_docs", maxCount: 1 },
    { name: "letter_of_acceptance", maxCount: 1 },
  ]),
  updatePurchaseOrderCtrl,
);

purchaseOrderRouter.delete(
  "/temporary-remove/single/:orderId",
  delSinglePurchaseOrderPermtCtrl,
);

purchaseOrderRouter.post(
  "/dispatch/:purchaseOrderId",
  fileUploader.array("files", 10),
  createDispatchCtrl,
);

export default purchaseOrderRouter;
