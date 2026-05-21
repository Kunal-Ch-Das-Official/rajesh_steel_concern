"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const fetchRawGoodPurchaseByPOCtrl = async (req, res) => {
    const { orderId } = req.params;
    try {
        const fetchRawGoodsPurchase = await prisma_1.default.raw_goods_purchase.findMany({
            where: {
                purchaseOrderId: orderId,
            },
            include: {
                rawMaterial: true,
            },
        });
        if (!fetchRawGoodsPurchase) {
            (0, notFoundRes_1.default)(res, "Something went wrong, requested production assign stock data was not found.");
        }
        else {
            return res.status(200).json(fetchRawGoodsPurchase);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later or contact to support team.");
    }
};
exports.default = fetchRawGoodPurchaseByPOCtrl;
