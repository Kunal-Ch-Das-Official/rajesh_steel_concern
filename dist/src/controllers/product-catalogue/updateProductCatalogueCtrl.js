"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const client_1 = require("@prisma/client");
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const cloudUploader_1 = __importDefault(require("../../helper/asset-handler/cloudUploader"));
const cloudDestroyer_1 = __importDefault(require("../../helper/asset-handler/cloudDestroyer"));
const updateProductCatalogueCtrl = async (req, res) => {
    var _a, _b, _c;
    const { itemId } = req.params;
    /* ---------------- PARAM VALIDATION ---------------- */
    if (!itemId || typeof itemId !== "string") {
        return (0, notFoundRes_1.default)(res, "Invalid or missing product identifier.");
    }
    /* ---------------- BODY & FILE PREP ---------------- */
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const file = req.file;
    const itemName = typeof body.itemName === "string" ? body.itemName.trim() : undefined;
    const itemDescription = typeof body.itemDescription === "string"
        ? body.itemDescription.trim()
        : undefined;
    const itemMeasurement = typeof body.itemMeasurement === "string"
        ? body.itemMeasurement.trim()
        : undefined;
    const itemWeightRaw = typeof body.itemWeight === "string" ? body.itemWeight.trim() : undefined;
    /* ---------------- FILE VALIDATION ---------------- */
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (file && !allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({
            success: false,
            message: "Invalid file type",
            details: "Only JPEG, PNG, WEBP images are allowed.",
        });
    }
    try {
        /* ---------------- FETCH EXISTING ---------------- */
        const existingItem = await prisma_1.default.product_catalogue.findUnique({
            where: { id: itemId },
        });
        if (!existingItem) {
            return (0, notFoundRes_1.default)(res, "Requested product catalogue item was not found.");
        }
        const previousPhoto = existingItem.itemPhoto;
        const previousPublicId = (_b = previousPhoto === null || previousPhoto === void 0 ? void 0 : previousPhoto.publicId) !== null && _b !== void 0 ? _b : null;
        /* ---------------- UPLOAD NEW IMAGE ---------------- */
        let uploadedImage = null;
        if (file) {
            uploadedImage = (await (0, cloudUploader_1.default)(file, "produced-items"));
            if (!(uploadedImage === null || uploadedImage === void 0 ? void 0 : uploadedImage.publicId)) {
                return (0, internalServerError_1.default)(res, "Failed to upload image. Please try again.");
            }
        }
        /* ---------------- BUILD UPDATE PAYLOAD ---------------- */
        const updateData = {};
        if (itemName !== undefined) {
            updateData.itemName = itemName;
        }
        if (itemDescription !== undefined) {
            updateData.itemDescription = itemDescription;
        }
        if (itemMeasurement !== undefined) {
            updateData.itemMeasurement = itemMeasurement;
        }
        if (itemWeightRaw !== undefined) {
            const parsedWeight = Number(itemWeightRaw);
            if (isNaN(parsedWeight)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid item weight",
                    details: "Item weight must be a valid number.",
                });
            }
            // ✅ Prisma Decimal safe assignment
            updateData.itemWeight = new client_1.Prisma.Decimal(parsedWeight);
        }
        if (uploadedImage) {
            updateData.itemPhoto = uploadedImage;
        }
        /* ---------------- NO CHANGES ---------------- */
        if (Object.keys(updateData).length === 0) {
            return res.status(200).json({
                success: true,
                message: "No changes detected.",
                details: "The product catalogue item remains unchanged.",
                data: existingItem,
            });
        }
        /* ---------------- UPDATE DATABASE ---------------- */
        const updatedItem = await prisma_1.default.product_catalogue.update({
            where: { id: itemId },
            data: updateData,
        });
        /* ---------------- CLEAN OLD IMAGE ---------------- */
        if (previousPublicId && (uploadedImage === null || uploadedImage === void 0 ? void 0 : uploadedImage.publicId)) {
            (0, cloudDestroyer_1.default)(previousPublicId).catch((err) => console.error("Failed to delete old image:", err));
        }
        /* ---------------- SUCCESS RESPONSE ---------------- */
        return res.status(200).json({
            success: true,
            message: "Product catalogue updated successfully.",
            details: "Your changes have been saved.",
            data: updatedItem,
        });
    }
    catch (error) {
        console.error("updateProductCatalogueCtrl error:", error);
        return (0, internalServerError_1.default)(res, (_c = error === null || error === void 0 ? void 0 : error.message) !== null && _c !== void 0 ? _c : "Something went wrong, please try again later.");
    }
};
exports.default = updateProductCatalogueCtrl;
