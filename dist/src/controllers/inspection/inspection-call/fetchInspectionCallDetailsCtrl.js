"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const fetchInspectionCallDetailsCtrl = async (req, res) => {
    const { purchaseId, callId } = req.query;
    try {
        if (purchaseId) {
            const fetchByPo = await prisma_1.default.inspection_call.findMany({
                where: {
                    purchaseOrderId: purchaseId,
                },
                include: {
                    inspectionProcess: {
                        include: {
                            inspectionDocuments: true,
                        },
                    },
                    purchaseOrderRel: true,
                },
            });
            if (!fetchByPo) {
                return (0, notFoundRes_1.default)(res, "Inspection call not available associated with this purchase order.");
            }
            else {
                return res.status(200).json(fetchByPo);
            }
        }
        else if (callId) {
            const fetchByid = await prisma_1.default.inspection_call.findUnique({
                where: {
                    id: callId,
                },
                include: {
                    inspectionProcess: {
                        include: {
                            inspectionDocuments: true,
                        },
                    },
                    purchaseOrderRel: {
                        select: {
                            PODate: true,
                            PONumber: true,
                            currentStatus: true,
                            // deliveryDate: true,
                            inspectionAgency: true,
                            // orderQuantity: true,
                            orderingParty: true,
                        },
                    },
                },
            });
            if (!fetchByid) {
                return (0, notFoundRes_1.default)(res, "Inspection call not available associated with this identifier");
            }
            else {
                return res.status(200).json(fetchByid);
            }
        }
        else {
            const fetchAll = await prisma_1.default.inspection_call.findMany({
                include: {
                    inspectionProcess: {
                        include: {
                            inspectionDocuments: true,
                        },
                    },
                    purchaseOrderRel: {
                        select: {
                            PODate: true,
                            PONumber: true,
                            currentStatus: true,
                            // deliveryDate: true,
                            inspectionAgency: true,
                            // orderQuantity: true,
                            orderingParty: true,
                        },
                    },
                },
            });
            return res.status(200).json(fetchAll);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again or contact to support.");
    }
};
exports.default = fetchInspectionCallDetailsCtrl;
