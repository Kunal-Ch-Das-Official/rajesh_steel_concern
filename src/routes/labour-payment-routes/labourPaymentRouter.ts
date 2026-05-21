import { Router } from "express";
import generatePaymentSheetCtrl from "../../controllers/labour-payment/generatePaymentSheetCtrl";
import getAllLabourPaymentRecordCtrl from "../../controllers/labour-payment/getAllLabourPaymentRecordCtrl";
import delPaymentRecordPermtCtrl from "../../controllers/labour-payment/delPaymentRecordPermtCtrl";
import delPaymentRecordTempCtrl from "../../controllers/labour-payment/delPaymentRecordTempCtrl";

const labourPaymentRouter = Router();

labourPaymentRouter.post(
  "/generate-payment-sheet/:labourId",
  generatePaymentSheetCtrl
);

labourPaymentRouter.get(
  "/payment-sheet/:labourId",
  getAllLabourPaymentRecordCtrl
);

labourPaymentRouter.delete(
  "/remove-temporary/payment-sheet/:recordId",
  delPaymentRecordTempCtrl
);

labourPaymentRouter.delete(
  "/remove-permanent/payment-sheet/:recordId",
  delPaymentRecordPermtCtrl
);

export default labourPaymentRouter;
