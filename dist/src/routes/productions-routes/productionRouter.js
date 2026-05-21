"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const createProductionRecordCtrl_1 = __importDefault(require("../../controllers/production-records/createProductionRecordCtrl"));
const fetchProductionRecordCtrl_1 = __importDefault(require("../../controllers/production-records/fetchProductionRecordCtrl"));
const startProductionProcessCtrl_1 = __importDefault(require("../../controllers/production-records/production-process/startProductionProcessCtrl"));
const fetchProductionProcessCtrl_1 = __importDefault(require("../../controllers/production-records/production-process/fetchProductionProcessCtrl"));
const sendItemToVendorCtrl_1 = __importDefault(require("../../controllers/production-records/vendor-productions/sendItemToVendorCtrl"));
const fetchVendorProductionCtrl_1 = __importDefault(require("../../controllers/production-records/vendor-productions/fetchVendorProductionCtrl"));
const addReceiptRecordCtrl_1 = __importDefault(require("../../controllers/production-records/vendor-productions/addReceiptRecordCtrl"));
const fetchProcessAssignStockCtrl_1 = __importDefault(require("../../controllers/production-records/stocks/fetchProcessAssignStockCtrl"));
const resendItemToVendorCtrl_1 = __importDefault(require("../../controllers/production-records/vendor-productions/resendItemToVendorCtrl"));
const fetchProductionRecordRemainderCtrl_1 = __importDefault(require("../../controllers/production-records/production-record-remainder/fetchProductionRecordRemainderCtrl"));
const fetchAllUnfinishedProcessCtrl_1 = __importDefault(require("../../controllers/production-records/production-process/fetchAllUnfinishedProcessCtrl"));
const fetchProcessByCosigneeRecordCtrl_1 = __importDefault(require("../../controllers/production-records/production-process/fetchProcessByCosigneeRecordCtrl"));
const fetchProductionRecordByPoCtrl_1 = __importDefault(require("../../controllers/production-records/fetchProductionRecordByPoCtrl"));
const fetchRawGoodPurchaseByPOCtrl_1 = __importDefault(require("../../controllers/production-records/stocks/fetchRawGoodPurchaseByPOCtrl"));
const processWiseStockAllocationCtrl_1 = __importDefault(require("../../controllers/production-records/stocks/processWiseStockAllocationCtrl"));
const createConsigneeWiseProdRecordCtrl_1 = __importDefault(require("../../controllers/production-records/consignee-wise-production/createConsigneeWiseProdRecordCtrl"));
const fetchConsigneeWiseProductionCtrl_1 = __importDefault(require("../../controllers/production-records/consignee-wise-production/fetchConsigneeWiseProductionCtrl"));
const updateProcessStatusCtrl_1 = __importDefault(require("../../controllers/production-records/production-process/updateProcessStatusCtrl"));
const productionRouter = (0, express_1.Router)();
productionRouter.post("/new-production-record/:purchaseOrderId", createProductionRecordCtrl_1.default);
productionRouter.get("/fetch-production-records", fetchProductionRecordCtrl_1.default);
productionRouter.get("/fetch-production-record/:recordId", fetchProductionRecordCtrl_1.default);
// ! -------------------- Production Process ------------------------------
productionRouter.post("/start-production/:consigneeWiseProdId", startProductionProcessCtrl_1.default);
productionRouter.get("/fetch-process", fetchProductionProcessCtrl_1.default);
productionRouter.get("/fetch-process/:processId", 
// microProcessManager,
fetchProductionProcessCtrl_1.default);
productionRouter.get("/fetch-process-associated-record/:consgineeRecordId", 
// productionRecordManager,
fetchProcessByCosigneeRecordCtrl_1.default);
productionRouter.post("/create-record/vendor-production/:processId", sendItemToVendorCtrl_1.default);
productionRouter.post("/resend-goods/vendor/:vendorProductionId", resendItemToVendorCtrl_1.default);
productionRouter.get("/fetch-records/vendor-production", fetchVendorProductionCtrl_1.default);
productionRouter.get("/fetch-records/vendor-production/:vendorProductionId", fetchVendorProductionCtrl_1.default);
productionRouter.post("/create-record/goods-receipt/:productionId/:sentId", addReceiptRecordCtrl_1.default);
productionRouter.get("/fetch-process-assign/stock/:consigneeWiseProductionId", fetchProcessAssignStockCtrl_1.default);
productionRouter.get("/raw-material/:orderId", fetchRawGoodPurchaseByPOCtrl_1.default);
productionRouter.post("/assign-stock/process/:consigneeWiseProductionId/:rawPurchaseId", processWiseStockAllocationCtrl_1.default);
//! ------ FETCH UNFINISHED PROCESS ----------------
productionRouter.get("/fetch-unfinished-process", fetchAllUnfinishedProcessCtrl_1.default);
//* -------------------- PRODUCTION REMAINDER ROUTER ----------------------- //
productionRouter.get("/fetch-production-remainder/:consigneeWiseProdId", fetchProductionRecordRemainderCtrl_1.default);
productionRouter.get("/fetch-production-record/by-order-id/:orderId", fetchProductionRecordByPoCtrl_1.default);
productionRouter.post("/create-single/consignee-wise-production/:productionRecordId", createConsigneeWiseProdRecordCtrl_1.default);
productionRouter.get("/fetch-consignee-wise/production-record/:consigneeId", fetchConsigneeWiseProductionCtrl_1.default);
productionRouter.post("/update-status/:processId", updateProcessStatusCtrl_1.default);
exports.default = productionRouter;
