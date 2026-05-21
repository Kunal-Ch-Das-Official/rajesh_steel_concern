"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const delOneRawMaterialPermtCtrl = async (req, res) => {
    const { itemId } = req.params;
    try {
        const isItemExist = await prisma_1.default.raw_materials.findUnique({
            where: {
                id: itemId,
                isRemoved: true
            },
        });
        if (!isItemExist) {
            return (0, notFoundRes_1.default)(res, "Requested item item was not found. Please check the credentials and try again.");
        }
        const removeItem = await prisma_1.default.raw_materials.delete({
            where: {
                id: itemId,
            },
        });
        if (!removeItem) {
            return (0, notImplementedError_1.default)(res, "An unexpected error occurred, Please try again.");
        }
        else {
            (0, successRes_1.default)(res, "Requested raw material record has been removed successfully.");
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later.");
    }
};
exports.default = delOneRawMaterialPermtCtrl;
