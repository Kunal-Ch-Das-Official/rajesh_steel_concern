"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const getPurchaseOrderCtrl = async (req, res) => {
    const { poId } = req.params;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;
    try {
        /* ---------------------------------- */
        /* 🔹 FETCH SINGLE PURCHASE ORDER */
        /* ---------------------------------- */
        if (poId) {
            const purchaseOrder = await prisma_1.default.purchase_orders.findUnique({
                where: { id: poId, isRemoved: false },
                include: {
                    inspectionCall: {
                        include: {
                            inspectionProcess: true,
                        },
                    },
                    itemRelation: true,
                    rawMaterialPurchase: true,
                    tenderRelation: {
                        include: {
                            costings: {
                                include: {
                                    rawCostingData: {
                                        include: {
                                            rawMaterials: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                    consigneeRel: {
                        select: {
                            id: true,
                            state: true,
                            location: true,
                            createdAt: true,
                            updatedAt: true,
                            isRemoved: true,
                            tenderId: true,
                            purchaseOrderId: true,
                        },
                    },
                },
            });
            if (!purchaseOrder) {
                return (0, notFoundRes_1.default)(res, "Requested purchase order was not found.");
            }
            res.status(200).json(purchaseOrder);
            return;
        }
        /* ---------------------------------- */
        /* 🔹 FETCH PAGINATED PURCHASE ORDERS */
        /* ---------------------------------- */
        const whereClause = { isRemoved: false }; // add filters here if needed
        const [purchaseOrders, total] = await Promise.all([
            prisma_1.default.purchase_orders.findMany({
                where: whereClause,
                skip,
                take: limit,
                include: {
                    itemRelation: true,
                    productionRecord: true,
                    inspectionCall: {
                        include: {
                            inspectionProcess: true,
                        },
                    },
                },
                orderBy: { createdAt: "desc" },
            }),
            prisma_1.default.purchase_orders.count({ where: whereClause }),
        ]);
        res.status(200).json({
            data: purchaseOrders,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later.");
    }
};
exports.default = getPurchaseOrderCtrl;
