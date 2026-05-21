import { Router } from "express";
import getMachineSuggestionLedger from "../../controllers/machine-ledger/getMachineSuggestionLedger";

const machineListLedgerRouter = Router();

machineListLedgerRouter.get("/machine-list-ledger", getMachineSuggestionLedger);

export default machineListLedgerRouter;
