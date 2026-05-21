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
const delManyRawMaterialPermtCtrl = async (req, res) => {
    const { itemsId } = req.body;
    if (!Array.isArray(itemsId) || itemsId.length === 0) {
        return (0, unprocessableRes_1.default)(res, "Invalid request. 'itemsId' must be a non-empty array.");
    }
    try {
        for (const givenId of itemsId) {
            const findRequestedRawMaterial = await prisma_1.default.raw_materials.findUnique({
                where: { id: givenId, isRemoved: true },
            });
            if (!findRequestedRawMaterial) {
                return (0, notFoundRes_1.default)(res, `Raw materials id:${givenId} does not exist.`);
            }
            if (findRequestedRawMaterial.isRemoved === true) {
                await prisma_1.default.raw_materials.delete({
                    where: { id: findRequestedRawMaterial.id },
                });
            }
            else {
                return (0, badRequestRes_1.default)(res, `Request is invalid. raw material id:${givenId} is not marked as removed yet.`);
            }
        }
        // If all deletions succeeded
        return (0, successRes_1.default)(res, "Requested raw material details have been successfully removed.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, "Something went wrong, Please try again later.");
    }
};
exports.default = delManyRawMaterialPermtCtrl;
