import { Router } from "express";
import createProductionRecordCtrl from "../../controllers/production-records/createProductionRecordCtrl";
import fetchProductionRecordCtrl from "../../controllers/production-records/fetchProductionRecordCtrl";
import startProductionProcessCtrl from "../../controllers/production-records/production-process/startProductionProcessCtrl";
import fetchProductionProcessCtrl from "../../controllers/production-records/production-process/fetchProductionProcessCtrl";
import sendItemToVendorCtrl from "../../controllers/production-records/vendor-productions/sendItemToVendorCtrl";
import fetchVendorProductionCtrl from "../../controllers/production-records/vendor-productions/fetchVendorProductionCtrl";
import addReceiptRecordCtrl from "../../controllers/production-records/vendor-productions/addReceiptRecordCtrl";
import fetchProcessAssignStockCtrl from "../../controllers/production-records/stocks/fetchProcessAssignStockCtrl";
import resendItemToVendorCtrl from "../../controllers/production-records/vendor-productions/resendItemToVendorCtrl";
import fetchProductionRecordRemainderCtrl from "../../controllers/production-records/production-record-remainder/fetchProductionRecordRemainderCtrl";
import fetchAllUnfinishedProcessCtrl from "../../controllers/production-records/production-process/fetchAllUnfinishedProcessCtrl";
import fetchProcessByCosigneeRecordCtrl from "../../controllers/production-records/production-process/fetchProcessByCosigneeRecordCtrl";
import fetchProductionRecordByPoCtrl from "../../controllers/production-records/fetchProductionRecordByPoCtrl";
import fetchRawGoodPurchaseByPOCtrl from "../../controllers/production-records/stocks/fetchRawGoodPurchaseByPOCtrl";
import processWiseStockAllocationCtrl from "../../controllers/production-records/stocks/processWiseStockAllocationCtrl";
import createConsigneeWiseProdRecordCtrl from "../../controllers/production-records/consignee-wise-production/createConsigneeWiseProdRecordCtrl";
import fetchConsigneeWiseProductionCtrl from "../../controllers/production-records/consignee-wise-production/fetchConsigneeWiseProductionCtrl";
import updateProcessStatusCtrl from "../../controllers/production-records/production-process/updateProcessStatusCtrl";




const productionRouter = Router();

productionRouter.post(
  "/new-production-record/:purchaseOrderId",
  createProductionRecordCtrl,
);

productionRouter.get("/fetch-production-records", fetchProductionRecordCtrl);

productionRouter.get(
  "/fetch-production-record/:recordId",
  fetchProductionRecordCtrl,
);

// ! -------------------- Production Process ------------------------------
productionRouter.post(
  "/start-production/:consigneeWiseProdId",
  startProductionProcessCtrl,
);

productionRouter.get("/fetch-process", fetchProductionProcessCtrl);

productionRouter.get(
  "/fetch-process/:processId",
  // microProcessManager,
  fetchProductionProcessCtrl,
);

productionRouter.get(
  "/fetch-process-associated-record/:consgineeRecordId",
  // productionRecordManager,
  fetchProcessByCosigneeRecordCtrl,
);

productionRouter.post(
  "/create-record/vendor-production/:processId",
  sendItemToVendorCtrl,
);

productionRouter.post(
  "/resend-goods/vendor/:vendorProductionId",
  resendItemToVendorCtrl,
);

productionRouter.get(
  "/fetch-records/vendor-production",
  fetchVendorProductionCtrl,
);

productionRouter.get(
  "/fetch-records/vendor-production/:vendorProductionId",
  fetchVendorProductionCtrl,
);

productionRouter.post(
  "/create-record/goods-receipt/:productionId/:sentId",
  addReceiptRecordCtrl,
);

productionRouter.get(
  "/fetch-process-assign/stock/:consigneeWiseProductionId",
  fetchProcessAssignStockCtrl,
);

productionRouter.get("/raw-material/:orderId", fetchRawGoodPurchaseByPOCtrl);

productionRouter.post("/assign-stock/process/:consigneeWiseProductionId/:rawPurchaseId", processWiseStockAllocationCtrl);
   


//! ------ FETCH UNFINISHED PROCESS ----------------
productionRouter.get(
  "/fetch-unfinished-process",
  fetchAllUnfinishedProcessCtrl,
);

//* -------------------- PRODUCTION REMAINDER ROUTER ----------------------- //
productionRouter.get(
  "/fetch-production-remainder/:consigneeWiseProdId",
  fetchProductionRecordRemainderCtrl,
);

productionRouter.get(
  "/fetch-production-record/by-order-id/:orderId",
  fetchProductionRecordByPoCtrl,
);


productionRouter.post("/create-single/consignee-wise-production/:productionRecordId", createConsigneeWiseProdRecordCtrl)


productionRouter.get("/fetch-consignee-wise/production-record/:consigneeId", fetchConsigneeWiseProductionCtrl);


productionRouter.post("/update-status/:processId", updateProcessStatusCtrl)
export default productionRouter;
