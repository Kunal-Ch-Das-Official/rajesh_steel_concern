import { Router } from "express";
import { getVendorSuggestionLedger } from "../../controllers/vendor-ledger/getVendorSuggestionLedger";

const vendorLedgerRouter = Router();

vendorLedgerRouter.get("/vendor-ledger", getVendorSuggestionLedger);

export default vendorLedgerRouter;
