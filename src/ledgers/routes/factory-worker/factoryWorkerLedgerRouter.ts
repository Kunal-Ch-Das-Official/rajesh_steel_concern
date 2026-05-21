import { Router } from "express";
import getLabourSuggestionLedger from "../../controllers/factory-worker-ledger/getLabourSuggestionLedger";

const factoryWorkerLedgerRouter = Router();

factoryWorkerLedgerRouter.get("/factory-worker", getLabourSuggestionLedger);

export default factoryWorkerLedgerRouter;
