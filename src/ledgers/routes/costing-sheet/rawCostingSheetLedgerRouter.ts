import { Router } from "express";
import getCostingSheetLedger from "../../controllers/costing-sheet-ledger/getCostingSheetLedger";

const rawCostingSheetLedgerRouter = Router();

rawCostingSheetLedgerRouter.get("/raw-costing-ledger", getCostingSheetLedger);

export default rawCostingSheetLedgerRouter;
