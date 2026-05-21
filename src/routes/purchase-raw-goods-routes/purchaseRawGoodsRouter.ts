import { Router } from "express";
import addNewPurchaseRecordsCtrl from "../../controllers/purchase-raw-goods/addNewPurchaseRecordsCtrl";
import fetchPurchaseRecordsCtrl from "../../controllers/purchase-raw-goods/fetchPurchaseRecordsCtrl";
import purchaseSingleRawGoodsRecordCtrl from "../../controllers/purchase-raw-goods/purchaseSingleRawGoodsRecordCtrl";
import fetchRawGoodsPurchaseByProductionCtrl from "../../controllers/purchase-raw-goods/fetchRawGoodsPurchaseByProductionCtrl";
import purchaseRawGoodsLaterCtrl from "../../controllers/purchase-raw-goods/purchaseRawGoodsLaterCtrl";

const purchaseRawGoodsRouter = Router();

purchaseRawGoodsRouter.post(
  "/entry-purchase-record/:purchaseOrderId",
  addNewPurchaseRecordsCtrl,
);

purchaseRawGoodsRouter.get("/fetch-purchase-record", fetchPurchaseRecordsCtrl);
purchaseRawGoodsRouter.get(
  "/fetch-purchase-record/:purchaseRecordId",
  fetchPurchaseRecordsCtrl,
);

purchaseRawGoodsRouter.post(
  "/entry-single-purchase-record",
  purchaseSingleRawGoodsRecordCtrl,
);


purchaseRawGoodsRouter.post("/purchase-single-purchase-record-later", purchaseRawGoodsLaterCtrl)


purchaseRawGoodsRouter.get(
  "/fetch-raw-good-purchase-record/:productionRecordId",
  fetchRawGoodsPurchaseByProductionCtrl,
);
export default purchaseRawGoodsRouter;
