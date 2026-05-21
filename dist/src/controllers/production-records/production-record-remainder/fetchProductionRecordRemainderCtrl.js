"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const fetchProductionRecordRemainderCtrl = async (req, res) => {
    const { consigneeWiseProdId } = req.params;
    try {
        if (!consigneeWiseProdId) {
            return (0, badRequestRes_1.default)(res, "Consignee wise production id is required to proceed.");
        }
        const fetchProductionRecordRemainder = await prisma_1.default.consignee_wise_production_remainder.findUnique({
            where: {
                consigneeWiseProdId: consigneeWiseProdId,
            },
        });
        if (!fetchProductionRecordRemainder) {
            return (0, notFoundRes_1.default)(res, "Production record remainder was not found. Please check the credential and try again.");
        }
        else {
            return res.status(200).json(fetchProductionRecordRemainder);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message);
    }
};
exports.default = fetchProductionRecordRemainderCtrl;
