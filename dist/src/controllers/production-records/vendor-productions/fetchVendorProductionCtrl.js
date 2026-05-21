"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const fetchVendorProductionCtrl = async (req, res) => {
    const { vendorProductionId } = req.params;
    try {
        if (vendorProductionId) {
            const fetchRequestedRecord = await prisma_1.default.vendor_production.findUnique({
                where: {
                    id: vendorProductionId,
                },
                include: {
                    vendorRef: true,
                    receipts: true,
                    sent: true,
                    productionProcessRel: {
                        select: { id: true, plannedQuantity: true }
                    }
                },
            });
            if (!fetchRequestedRecord) {
                return (0, notFoundRes_1.default)(res, "Requested vendor production process was not found. Please try again or contact to support.");
            }
            else {
                return res.status(200).json(fetchRequestedRecord);
            }
        }
        else {
            const fetchAllRecord = await prisma_1.default.vendor_production.findMany({
                orderBy: {
                    createdAt: "desc",
                },
            });
            return res.status(200).json(fetchAllRecord);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again or contact to support.");
    }
};
exports.default = fetchVendorProductionCtrl;
