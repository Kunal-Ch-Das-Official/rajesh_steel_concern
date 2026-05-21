import { Router } from "express";
import createCostingsCtrl from "../../controllers/tender-operations/costing-report/createCostingsCtrl";
import roleAccessVerifier from "../../middleware/role-validator/roleAccessVerifier";
import fetchAllCostingsCtrl from "../../controllers/tender-operations/costing-report/fetchAllCostingsCtrl";
import delOneCostingReportPermtCtrl from "../../controllers/tender-operations/costing-report/delOneCostingReportPermtCtrl";
import fetchConsigneeByTenderCtrl from "../../controllers/tender-operations/consignee/fetchConsigneeByTenderCtrl";
import fetchRawCostingDataCtrl from "../../controllers/tender-operations/costing-report/fetchRawCostingDataCtrl";
import updateRejectedSheetCtrl from "../../controllers/tender-operations/costing-report/updateRejectedSheetCtrl";

const tenderCostingRouter = Router();

tenderCostingRouter.post(
  "/create-costing/:tenderDocId",
  roleAccessVerifier("EMPLOYEE", "DIRECTOR"),
  createCostingsCtrl
);

tenderCostingRouter.patch(
  "/update-old-costing/:costingId",
  roleAccessVerifier("EMPLOYEE", "DIRECTOR"),
  updateRejectedSheetCtrl
);

tenderCostingRouter.get(
  "/fetch-record",
  roleAccessVerifier("DIRECTOR"),
  fetchAllCostingsCtrl
);

tenderCostingRouter.get("/fetch-record/:costingId", fetchAllCostingsCtrl);

tenderCostingRouter.delete(
  "/remove-costing-report/:costingReportId",
  delOneCostingReportPermtCtrl
);

tenderCostingRouter.get(
  "/fetch-consignee/:tenderId",
  fetchConsigneeByTenderCtrl
);

tenderCostingRouter.get("/fetch-raw-costing-data", fetchRawCostingDataCtrl);

tenderCostingRouter.get(
  "/fetch-raw-costing-data/:costingDocId",
  fetchRawCostingDataCtrl
);

export default tenderCostingRouter;
