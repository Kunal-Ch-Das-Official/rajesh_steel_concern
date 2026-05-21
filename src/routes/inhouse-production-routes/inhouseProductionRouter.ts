import { Router } from "express";
import addNewProductionRecordCtrl from "../../controllers/production-records/inhouse-productions/daily-production-logs/addNewProductionRecordCtrl";
import updateProductionRecordCtrl from "../../controllers/production-records/inhouse-productions/daily-production-logs/updateProductionRecordCtrl";
import getProductionRecordsCtrl from "../../controllers/production-records/inhouse-productions/daily-production-logs/getProductionRecordsCtrl";
import tempDelProductionRecordOneCtrl from "../../controllers/production-records/inhouse-productions/daily-production-logs/temporary-remove/tempDelProductionRecordOneCtrl";
import tempDelProductionRecordManyCtrl from "../../controllers/production-records/inhouse-productions/daily-production-logs/temporary-remove/tempDelProductionRecordManyCtrl";
import delOneProductionRecordPermtCtrl from "../../controllers/production-records/inhouse-productions/daily-production-logs/permanent-remove/delOneProductionRecordPermtCtrl";
import delManyProductionRecordPermtCtrl from "../../controllers/production-records/inhouse-productions/daily-production-logs/permanent-remove/delManyProductionRecordPermtCtrl";
import fetchProductionLogsByProcessCtrl from "../../controllers/production-records/inhouse-productions/daily-production-logs/fetchProductionLogsByProcessCtrl";

const inhouseProductionRouter = Router();

inhouseProductionRouter.post("/add-new-record", addNewProductionRecordCtrl);

inhouseProductionRouter.get("/daily-logs/:processId", fetchProductionLogsByProcessCtrl)

inhouseProductionRouter.patch(
  "/update-record/:recordId",
  updateProductionRecordCtrl,
);

inhouseProductionRouter.get("/get-record/:recordId", getProductionRecordsCtrl);
inhouseProductionRouter.get("/get-records", getProductionRecordsCtrl);

inhouseProductionRouter.delete(
  "/remove-temporary/one/:recordId",
  tempDelProductionRecordOneCtrl,
);
inhouseProductionRouter.delete(
  "/remove-temporary/many",
  tempDelProductionRecordManyCtrl,
);

inhouseProductionRouter.delete(
  "/remove-permanently/one/:recordId",
  delOneProductionRecordPermtCtrl,
);
inhouseProductionRouter.delete(
  "/remove-permanently/many",
  delManyProductionRecordPermtCtrl,
);

export default inhouseProductionRouter;
