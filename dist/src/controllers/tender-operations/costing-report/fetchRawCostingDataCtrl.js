"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const fetchRawCostingDataCtrl = async (req, res) => {
    const { costingDocId } = req.params;
    try {
        if (costingDocId) {
            const fetchSelectedCosting = await prisma_1.default.tender_costing_raw_data.findMany({
                where: {
                    costingSheetId: costingDocId,
                },
                include: {
                    rawMaterials: true
                }
            });
            if (!fetchSelectedCosting) {
                return (0, notFoundRes_1.default)(res, "Tender costing data was not found. Please check the credential and try again.");
            }
            else {
                return res.status(200).json(fetchSelectedCosting);
            }
        }
        else {
            const fetchCostingData = await prisma_1.default.tender_costing_raw_data.findMany({});
            return res.status(200).json(fetchCostingData);
        }
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Internal server error, Try again later.");
    }
};
exports.default = fetchRawCostingDataCtrl;
