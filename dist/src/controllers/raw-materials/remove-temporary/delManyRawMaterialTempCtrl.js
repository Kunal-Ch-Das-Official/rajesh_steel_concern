"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const delManyRawMaterialTempCtrl = async (req, res) => {
    const { itemsId } = req.body;
    if (!Array.isArray(itemsId) || itemsId.length === 0) {
        return (0, unprocessableRes_1.default)(res, "Invalid request. 'itemsId' must be a non-empty array.");
    }
    try {
        for (const givenId of itemsId) {
            const findRequestedRawItemDetails = await prisma_1.default.raw_materials.findUnique({
                where: { id: givenId },
            });
            if (!findRequestedRawItemDetails) {
                return (0, notFoundRes_1.default)(res, `Raw material details associated with id:${givenId} do not exist.`);
            }
            if (findRequestedRawItemDetails.isRemoved === true) {
                return (0, badRequestRes_1.default)(res, `Raw material details associated with id:${givenId} have already been removed from this portal.`);
            }
            await prisma_1.default.raw_materials.update({
                where: { id: findRequestedRawItemDetails.id },
                data: { isRemoved: true },
            });
        }
        // ✅ Only one response after all updates succeed
        return (0, successRes_1.default)(res, "Requested raw material details have been successfully marked as removed from this portal.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = delManyRawMaterialTempCtrl;
