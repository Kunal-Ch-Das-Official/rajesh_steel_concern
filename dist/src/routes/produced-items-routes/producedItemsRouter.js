"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fileUploader_1 = __importDefault(require("../../middleware/multer/fileUploader"));
const addNewProductCatalogueCtrl_1 = __importDefault(require("../../controllers/product-catalogue/addNewProductCatalogueCtrl"));
const getProductCatalogueCtrl_1 = __importDefault(require("../../controllers/product-catalogue/getProductCatalogueCtrl"));
const updateProductCatalogueCtrl_1 = __importDefault(require("../../controllers/product-catalogue/updateProductCatalogueCtrl"));
const removeTempProductCatalogueCtrl_1 = __importDefault(require("../../controllers/product-catalogue/removeTempProductCatalogueCtrl"));
const productCatalogueRouter = (0, express_1.Router)();
productCatalogueRouter.post("/add-new-item", fileUploader_1.default.single("itemPhoto"), addNewProductCatalogueCtrl_1.default);
productCatalogueRouter.get("/get-item/:itemId", getProductCatalogueCtrl_1.default);
productCatalogueRouter.get("/get-items", getProductCatalogueCtrl_1.default);
productCatalogueRouter.patch("/update-item/:itemId", fileUploader_1.default.single("itemPhoto"), updateProductCatalogueCtrl_1.default);
productCatalogueRouter.post("/remove-item/:productId", removeTempProductCatalogueCtrl_1.default);
exports.default = productCatalogueRouter;
