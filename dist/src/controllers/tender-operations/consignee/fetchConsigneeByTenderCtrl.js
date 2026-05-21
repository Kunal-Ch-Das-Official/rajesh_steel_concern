"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const fetchConsigneeByTenderCtrl = async (req, res) => {
    const { tenderId } = req.params;
    try {
        const fetchAllConsignee = await prisma_1.default.consignee_details.findMany({
            where: {
                tenderId: tenderId,
            },
        });
        if (fetchAllConsignee.length === 0) {
            return (0, notFoundRes_1.default)(res, "No consignee details exist. Please check the credential and try again.");
        }
        else {
            res.status(200).json(fetchAllConsignee);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong | Internal server error | Please try again later.");
    }
};
exports.default = fetchConsigneeByTenderCtrl;
