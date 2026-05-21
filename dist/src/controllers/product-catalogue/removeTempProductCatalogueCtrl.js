"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const removeTempProductCatalogueCtrl = async (req, res) => {
    const { productId } = req.params;
    try {
        const isCatalogueExist = await prisma_1.default.product_catalogue.findUnique({
            where: {
                id: productId,
                isRemoved: false,
            },
        });
        if (!isCatalogueExist) {
            return (0, notFoundRes_1.default)(res, "Requested product catalogue was not found, Please check the credential and try again.");
        }
        else {
            const updateStatus = await prisma_1.default.product_catalogue.update({
                where: {
                    id: isCatalogueExist.id,
                },
                data: {
                    isRemoved: true,
                },
            });
            if (!updateStatus) {
                return (0, notImplementedError_1.default)(res, "Something went wrong, Unable to remove the data due to some technical error please try again later.");
            }
            else {
                return (0, successRes_1.default)(res, "Requested product has been removed successfully.");
            }
        }
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again or contact to support.");
    }
};
exports.default = removeTempProductCatalogueCtrl;
