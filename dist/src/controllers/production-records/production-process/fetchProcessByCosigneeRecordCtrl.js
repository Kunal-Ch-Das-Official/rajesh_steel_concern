"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const fetchProcessByCosigneeRecordCtrl = async (req, res) => {
    const { consgineeRecordId } = req.params;
    if (!consgineeRecordId) {
        return (0, badRequestRes_1.default)(res, "Consignee record ID is required.");
    }
    try {
        const requestedProcess = await prisma_1.default.production_process.findMany({
            where: {
                consigneeWiseProdId: consgineeRecordId,
            },
            include: {
                achievedQtyRel: true,
                inhouseProductionRel: true,
                vendorProductionRel: true,
                // Updated relation path based on your new schema
                consigneeWiseProductionRecord: {
                    select: {
                        deliveryDate: true,
                        isCompleted: true,
                        productionRecordRel: {
                            select: {
                                isFinished: true,
                                purchaseOrderRel: {
                                    select: {
                                        orderingParty: true,
                                        PONumber: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        if (!requestedProcess || requestedProcess.length === 0) {
            return (0, notFoundRes_1.default)(res, "No production processes associated with this consignee record were found.");
        }
        return res.status(200).json(requestedProcess);
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong while fetching production processes.");
    }
};
exports.default = fetchProcessByCosigneeRecordCtrl;
