import { Router } from "express";
import getRawMaterialSuggestionCtrl from "../../controllers/raw-material-ledger/getRawMaterialSuggestionCtrl";

const rawMaterialLedgerRouter = Router();

rawMaterialLedgerRouter.get("/raw-material-ledger", getRawMaterialSuggestionCtrl)




export default rawMaterialLedgerRouter;
