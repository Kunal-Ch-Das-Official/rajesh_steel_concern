import { Router } from "express";
import { getPurchaseOrderSuggestionLedger } from "../../controllers/purchase-order/getPurchaseOrderSuggestionLedger";

const purchaseOrderLedgerRouter = Router();

purchaseOrderLedgerRouter.get(
  "/purchase-order-ledger",
  getPurchaseOrderSuggestionLedger,
);

export default purchaseOrderLedgerRouter;
