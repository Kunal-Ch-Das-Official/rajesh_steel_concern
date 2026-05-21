"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const fetchConsigneeWiseProductionCtrl = async (req, res) => {
    const { consigneeId } = req.params;
    try {
        const fetchProdRecord = await prisma_1.default.consignee_wise_production.findUnique({
            where: {
                consigneeId: consigneeId,
            },
            include: {
                consigneeRel: true,
            },
        });
        if (!fetchProdRecord) {
            return (0, notFoundRes_1.default)(res, "Something went wrong, consignee wise production was not found.");
        }
        else {
            return res.status(200).json(fetchProdRecord);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = fetchConsigneeWiseProductionCtrl;
