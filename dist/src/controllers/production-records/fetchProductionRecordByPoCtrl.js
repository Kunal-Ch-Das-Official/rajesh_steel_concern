"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const fetchProductionRecordByPoCtrl = async (req, res) => {
    const { orderId } = req.params;
    try {
        const findProductionRecord = await prisma_1.default.production_record.findUnique({
            where: {
                purchaseOrderId: orderId,
            },
        });
        if (!findProductionRecord) {
            return (0, notFoundRes_1.default)(res, "Requested production record was not found associating this order id");
        }
        else {
            return res.status(200).json(findProductionRecord);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error instanceof Error ? error.message : "An unexpected error occurred.");
    }
};
exports.default = fetchProductionRecordByPoCtrl;
