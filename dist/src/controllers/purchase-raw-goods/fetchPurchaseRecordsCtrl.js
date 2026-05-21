"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const fetchPurchaseRecordsCtrl = async (req, res) => {
    const { purchaseRecordId } = req.params;
    try {
        if (purchaseRecordId) {
            const isRecordExist = await prisma_1.default.raw_goods_purchase.findUnique({
                where: {
                    id: purchaseRecordId,
                    isRemoved: false,
                },
                include: {
                    rawMaterial: true
                }
            });
            if (!isRecordExist) {
                return (0, notFoundRes_1.default)(res, "Requested purchase record was not found.");
            }
            return res.status(200).json(isRecordExist);
        }
        else {
            const fetchAllRecords = await prisma_1.default.raw_goods_purchase.findMany({});
            const returnData = fetchAllRecords.filter((records) => records.isRemoved === false);
            return res.status(200).json(returnData);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = fetchPurchaseRecordsCtrl;
