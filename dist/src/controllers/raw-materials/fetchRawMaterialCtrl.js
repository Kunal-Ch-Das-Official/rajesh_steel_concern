"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const fetchRawMaterialCtrl = async (req, res) => {
    const { itemId } = req.params;
    try {
        if (itemId) {
            const fetchReqRawMaterial = await prisma_1.default.raw_materials.findUnique({
                where: {
                    id: itemId,
                    isRemoved: false,
                },
                include: {
                    rawGoodsPurchases: true,
                    stock: {
                        include: {
                            movementRecord: true,
                        },
                    },
                },
            });
            if (!fetchReqRawMaterial) {
                return (0, notFoundRes_1.default)(res, "Requested raw material details was not found, Please check the credential and try again.");
            }
            else {
                return res.status(200).json(fetchReqRawMaterial);
            }
        }
        else {
            const fetchAllRawMaterial = await prisma_1.default.raw_materials.findMany({});
            const allRawMaterials = fetchAllRawMaterial.filter((data) => {
                return data.isRemoved === false;
            });
            return res.status(200).json(allRawMaterials);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = fetchRawMaterialCtrl;
