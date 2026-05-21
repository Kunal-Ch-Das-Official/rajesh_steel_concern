"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const getConsigneeDataCtrl = async (req, res) => {
    const { consigneeId } = req.params;
    try {
        if (consigneeId) {
            const fetchConsigneeDetails = await prisma_1.default.consignee_details.findUnique({
                where: {
                    id: consigneeId,
                },
            });
            if (!fetchConsigneeDetails) {
                return (0, notFoundRes_1.default)(res, "Requested consignee details was not found or something went wrong. Please try again later.");
            }
            else {
                return res.status(200).json(fetchConsigneeDetails);
            }
        }
        else {
            const fetchAllConsigneeDetails = await prisma_1.default.consignee_details.findMany();
            return res.status(200).json(fetchAllConsigneeDetails);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = getConsigneeDataCtrl;
