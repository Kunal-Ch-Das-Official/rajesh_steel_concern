"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const conflictRes_1 = __importDefault(require("../../utils/responses/client-error/conflictRes"));
const createdRes_1 = __importDefault(require("../../utils/responses/success-res/createdRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const uuid_1 = require("uuid");
const client_1 = require("@prisma/client/runtime/client");
const dayExtractor_1 = __importDefault(require("../../helper/day-extractor/dayExtractor"));
const createProductionRecordCtrl = async (req, res) => {
    const { purchaseOrderId } = req.params;
    const { consigneeDetails, } = req.body;
    try {
        /* ------------------------- VALIDATIONS ------------------------- */
        if (!purchaseOrderId)
            return (0, badRequestRes_1.default)(res, "Purchase Order ID is required.");
        if (!consigneeDetails ||
            !Array.isArray(consigneeDetails) ||
            consigneeDetails.length === 0) {
            return (0, badRequestRes_1.default)(res, "At least one consignee must be selected to start production.");
        }
        /* ------------------------- FETCH & VERIFY PO ------------------------- */
        const purchaseOrder = await prisma_1.default.purchase_orders.findUnique({
            where: { id: purchaseOrderId },
            include: {
                itemRelation: true,
                productionRecord: true,
            },
        });
        if (!purchaseOrder)
            return (0, notFoundRes_1.default)(res, "Purchase order not found.");
        if (purchaseOrder.isCanceled)
            return (0, badRequestRes_1.default)(res, "Cannot start production for a cancelled PO.");
        if (purchaseOrder.productionRecord)
            return (0, conflictRes_1.default)(res, "Production already started for this PO.");
        if (!purchaseOrder.itemRelation)
            return (0, badRequestRes_1.default)(res, "PO has no product assigned.");
        /* ------------------------- DB TRANSACTION ------------------------- */
        await prisma_1.default.$transaction(async (tx) => {
            // 1. Create Production Record & Selected Consignee Records
            const productionRecord = await tx.production_record.create({
                data: {
                    purchaseOrderId: purchaseOrder.id,
                    catalogueId: purchaseOrder.itemRelation.id,
                    consigneeWiseProductionRecord: {
                        create: consigneeDetails.map((c) => ({
                            id: (0, uuid_1.v4)(),
                            consigneeId: c.consigneeId,
                            location: c.location,
                            quantity: c.quantity,
                            quantityType: c.quantityType,
                            startDate: new Date(c.startDate),
                            deliveryDate: new Date(c.deliveryDate),
                            deliveryTimeline: (0, dayExtractor_1.default)(String(c.startDate), String(c.deliveryDate)),
                            state: c.state,
                            rate: new client_1.Decimal(c.rate || 0),
                        })),
                    },
                },
                include: {
                    consigneeWiseProductionRecord: true,
                },
            });
            // 2. Create Remainder records for each consignee
            // This tracks the pending work/targets for each location
            for (const consignee of productionRecord.consigneeWiseProductionRecord) {
                await tx.consignee_wise_production_remainder.create({
                    data: {
                        consigneeWiseProdId: consignee.id,
                        remainingQtyNos: consignee.quantity,
                        remainingTimeline: consignee.deliveryTimeline,
                    },
                });
            }
            // 3. Update PO Status to IN_PROGRESS
            await tx.purchase_orders.update({
                where: { id: purchaseOrder.id },
                data: { currentStatus: "IN_PROGRESS" },
            });
        });
        return (0, createdRes_1.default)(res, "Production record initiated. You can now allocate stock manually.");
    }
    catch (error) {
        console.error("PRODUCTION_RECORD_ERROR:", error);
        return (0, internalServerError_1.default)(res, error instanceof Error ? error.message : "An unexpected error occurred.");
    }
};
exports.default = createProductionRecordCtrl;
