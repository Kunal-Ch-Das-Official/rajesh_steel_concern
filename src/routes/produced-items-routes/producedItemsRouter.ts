import { Router } from "express";
import fileUploader from "../../middleware/multer/fileUploader";
import addNewProductCatalogueCtrl from "../../controllers/product-catalogue/addNewProductCatalogueCtrl";
import getProductCatalogueCtrl from "../../controllers/product-catalogue/getProductCatalogueCtrl";
import updateProductCatalogueCtrl from "../../controllers/product-catalogue/updateProductCatalogueCtrl";
import removeTempProductCatalogueCtrl from "../../controllers/product-catalogue/removeTempProductCatalogueCtrl";

const productCatalogueRouter = Router();

productCatalogueRouter.post(
  "/add-new-item",
  fileUploader.single("itemPhoto"),
  addNewProductCatalogueCtrl,
);

productCatalogueRouter.get("/get-item/:itemId", getProductCatalogueCtrl);

productCatalogueRouter.get("/get-items", getProductCatalogueCtrl);

productCatalogueRouter.patch(
  "/update-item/:itemId",
  fileUploader.single("itemPhoto"),
  updateProductCatalogueCtrl,
);

productCatalogueRouter.post(
  "/remove-item/:productId",
  removeTempProductCatalogueCtrl,
);

export default productCatalogueRouter;
