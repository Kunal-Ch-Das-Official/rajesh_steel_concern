"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const fetchRawGoodsPurchaseByProductionCtrl = async (req, res) => {
    const { productionRecordId } = req.params;
    try {
        const findProductionRecord = await prisma_1.default.production_record.findUnique({
            where: {
                id: productionRecordId,
            },
            include: {
                purchaseOrderRel: true,
            },
        });
        if (!findProductionRecord) {
            return (0, notFoundRes_1.default)(res, "Production record was not found. Please check the credential and try again.");
        }
        const getRawMaterialPurchaseRecord = await prisma_1.default.raw_goods_purchase.findMany({
            where: {
                purchaseOrderId: findProductionRecord.purchaseOrderRel.id,
            },
        });
        if (getRawMaterialPurchaseRecord.length === 0) {
            return (0, notFoundRes_1.default)(res, "Raw material purchase record was not found. Please check the credential and try again.");
        }
        else {
            return res.status(200).json(getRawMaterialPurchaseRecord);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again or contact to support team.");
    }
};
exports.default = fetchRawGoodsPurchaseByProductionCtrl;
