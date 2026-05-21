"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const fetchProcessAssignStockCtrl = async (req, res) => {
    const { consigneeWiseProductionId, } = req.params;
    try {
        const fetchRecordAssignStock = await prisma_1.default.process_assign_stock.findMany({
            where: {
                consigneeWiseProductionId: consigneeWiseProductionId,
            },
            include: {
                rawMaterial: true
            },
        });
        if (!fetchRecordAssignStock) {
            (0, notFoundRes_1.default)(res, "Something went wrong, requested production assign stock data was not found.");
        }
        else {
            return res.status(200).json(fetchRecordAssignStock);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later or contact to support team.");
    }
};
exports.default = fetchProcessAssignStockCtrl;
