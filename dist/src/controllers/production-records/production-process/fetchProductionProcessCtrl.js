"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const fetchProductionProcessCtrl = async (req, res) => {
    const { processId } = req.params;
    try {
        /* -------------------------------------------------------------------------- */
        /* FETCH SINGLE                                                               */
        /* -------------------------------------------------------------------------- */
        if (processId) {
            const requestedProcess = await prisma_1.default.production_process.findUnique({
                where: { id: processId },
                include: {
                    achievedQtyRel: true,
                    inhouseProductionRel: true,
                    vendorProductionRel: {
                        include: {
                            vendorRef: true,
                            sent: {
                                include: { receipts: true },
                            },
                            receipts: true,
                        },
                    },
                    // Updated relation path: process -> consignee record -> production record
                    consigneeWiseProductionRecord: {
                        include: {
                            productionRecordRel: {
                                select: {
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
            });
            if (!requestedProcess) {
                (0, notFoundRes_1.default)(res, "Requested process reference was not found.");
                return;
            }
            // --- LOGIC: Calculate Metrics ---
            let processWithMetrics = { ...requestedProcess };
            const vendorData = requestedProcess.vendorProductionRel;
            if (vendorData) {
                const totalSentQty = vendorData.sent.reduce((acc, item) => acc + (Number(item.sentQty) || 0), 0);
                let totalReceivedQty = 0;
                let totalRejectedQty = 0;
                vendorData.sent.forEach((sentItem) => {
                    if (sentItem.receipts && Array.isArray(sentItem.receipts)) {
                        sentItem.receipts.forEach((r) => {
                            totalReceivedQty += Number(r.receivedQty) || 0;
                            totalRejectedQty += Number(r.rejectedQty) || 0;
                        });
                    }
                });
                const totalHandledQty = totalReceivedQty + totalRejectedQty;
                // Status Derivation
                let derivedStatus = "PENDING_DISPATCH";
                if (totalSentQty > 0) {
                    if (totalHandledQty === 0) {
                        derivedStatus = "IN_TRANSIT";
                    }
                    else if (totalHandledQty < totalSentQty) {
                        derivedStatus = "PARTIALLY_RECEIVED";
                    }
                    else if (totalHandledQty >= totalSentQty) {
                        derivedStatus = "CLOSED";
                    }
                }
                processWithMetrics.vendorProductionRel = {
                    ...vendorData,
                    metrics: {
                        totalSentQty,
                        totalReceivedQty,
                        totalRejectedQty,
                        totalHandledQty,
                        pendingQty: Math.max(0, totalSentQty - totalHandledQty),
                        derivedStatus,
                    },
                };
            }
            res.status(200).json(processWithMetrics);
            return;
        }
        /* -------------------------------------------------------------------------- */
        /* FETCH ALL                                                                  */
        /* -------------------------------------------------------------------------- */
        const allProcesses = await prisma_1.default.production_process.findMany({
            where: { isRemoved: false },
            include: {
                vendorProductionRel: {
                    select: { id: true },
                },
                // Include basic consignee info for the list view
                consigneeWiseProductionRecord: {
                    select: {
                        location: true,
                        productionRecordRel: {
                            select: {
                                productCatalogueRef: { select: { itemName: true } },
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });
        res.status(200).json(allProcesses);
        return;
    }
    catch (error) {
        console.error("FetchProductionProcess Error:", error);
        (0, internalServerError_1.default)(res, error.message || "An unexpected error occurred.");
        return;
    }
};
exports.default = fetchProductionProcessCtrl;
