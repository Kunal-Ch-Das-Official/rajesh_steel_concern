import { Router } from "express";
import getProductCatalogueSuggestionLedger from "../../controllers/product-catalogue/getProductCatalogueSuggestionLedger";

const productCatalogueLedgerRouter = Router();

productCatalogueLedgerRouter.get(
  "/product-catalogue-ledger",
  getProductCatalogueSuggestionLedger,
);

export default productCatalogueLedgerRouter;
