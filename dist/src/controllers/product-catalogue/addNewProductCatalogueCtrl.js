"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const prisma_1 = __importDefault(require("../../prisma"));
const addNewProductCatalogueLedger_1 = require("../../ledgers/controllers/product-catalogue/addNewProductCatalogueLedger");
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const cloudUploader_1 = __importDefault(require("../../helper/asset-handler/cloudUploader"));
const cloudDestroyer_1 = __importDefault(require("../../helper/asset-handler/cloudDestroyer"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const client_1 = require("@prisma/client/runtime/client");
const addNewProductCatalogueCtrl = async (req, res) => {
    const { itemName, itemDescription, itemMeasurement, itemWeight } = req.body;
    const file = req.file;
    const itemNameTrimmed = typeof itemName === "string" ? itemName.trim() : "";
    const itemDescriptionTrimmed = typeof itemDescription === "string" ? itemDescription.trim() : "";
    const itemMeasurementTrimmed = typeof itemMeasurement === "string" ? itemMeasurement.trim() : "";
    if (!itemNameTrimmed ||
        !itemDescriptionTrimmed ||
        !itemMeasurementTrimmed ||
        itemWeight === undefined) {
        return (0, badRequestRes_1.default)(res, "All fields are required to proceed.");
    }
    const parsedWeight = Number(itemWeight);
    if (isNaN(parsedWeight)) {
        return (0, badRequestRes_1.default)(res, "Item weight must be a valid number.");
    }
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (file && !allowedTypes.includes(file.mimetype)) {
        return (0, badRequestRes_1.default)(res, "Only JPEG, PNG, WEBP images are allowed.");
    }
    let cloudUploadResponse = null;
    try {
        if (file) {
            cloudUploadResponse = (await (0, cloudUploader_1.default)(file, "produced-items"));
        }
        const entryId = (0, uuid_1.v4)();
        const result = await prisma_1.default.$transaction(async (tx) => {
            var _a;
            const product = await tx.product_catalogue.create({
                data: {
                    id: entryId,
                    itemName: itemNameTrimmed,
                    itemDescription: itemDescriptionTrimmed,
                    itemMeasurement: itemMeasurementTrimmed,
                    itemWeight: (_a = new client_1.Decimal(parsedWeight)) !== null && _a !== void 0 ? _a : 0.00,
                    itemPhoto: cloudUploadResponse !== null && cloudUploadResponse !== void 0 ? cloudUploadResponse : null,
                },
            });
            const stock = await tx.produced_item_stock.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    productId: product.id,
                },
            });
            return { product, stock };
        });
        (0, addNewProductCatalogueLedger_1.addNewProductCatalogueLedger)({
            id: result.product.id,
            itemName: result.product.itemName,
            itemDescription: result.product.itemDescription,
            itemMeasurement: result.product.itemMeasurement,
            itemWeight: result.product.itemWeight,
            itemPhoto: result.product.itemPhoto,
        }).catch((err) => {
            console.error("Redis ledger failed:", err);
        });
        return (0, successRes_1.default)(res, "Requested item has been uploaded successfully.");
    }
    catch (error) {
        if (cloudUploadResponse === null || cloudUploadResponse === void 0 ? void 0 : cloudUploadResponse.publicId) {
            (0, cloudDestroyer_1.default)(cloudUploadResponse.publicId).catch(() => { });
        }
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to add new item due to internal server error.");
    }
};
exports.default = addNewProductCatalogueCtrl;
