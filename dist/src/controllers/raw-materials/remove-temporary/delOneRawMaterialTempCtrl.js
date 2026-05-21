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
const delOneRawMaterialTempCtrl = async (req, res) => {
    const { itemId } = req.params;
    try {
        const isItemExist = await prisma_1.default.raw_materials.findUnique({
            where: {
                id: itemId,
            },
        });
        if (!isItemExist) {
            return (0, notFoundRes_1.default)(res, "Requested item was not found. Please check the credential and try again.");
        }
        const updateStatus = await prisma_1.default.raw_materials.update({
            where: {
                id: itemId,
            },
            data: {
                isRemoved: true,
            },
        });
        if (!updateStatus) {
            return (0, notImplementedError_1.default)(res, "Something went wrong, Unable to remove requested item. Please try again later.");
        }
        (0, successRes_1.default)(res, "Requested item has been removed successfully.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = delOneRawMaterialTempCtrl;
