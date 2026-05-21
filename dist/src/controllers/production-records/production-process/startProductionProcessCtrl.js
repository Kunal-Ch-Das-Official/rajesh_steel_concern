"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const addDays_1 = __importDefault(require("../../../helper/summation-date/addDays"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const client_1 = require("@prisma/client/runtime/client");
const startProductionProcessCtrl = async (req, res) => {
    const { consigneeWiseProdId } = req.params;
    const { processName, expectedDaysRequire, stepType, startedAt, plannedQuantity, selectedRawGoods, productionType, previousProcessId, totalPhase, } = req.body;
    /* ---------------- Basic Validation ---------------- */
    if (!consigneeWiseProdId)
        return (0, badRequestRes_1.default)(res, "Consignee Production ID is required.");
    if (!stepType || !startedAt || !plannedQuantity || !productionType) {
        return (0, unprocessableRes_1.default)(res, "Required fields are missing.");
    }
    const startDate = new Date(startedAt);
    try {
        await prisma_1.default.$transaction(async (tx) => {
            // 1. CREATE THE NEW PROCESS
            const expectedEndDate = (0, addDays_1.default)(startDate, expectedDaysRequire);
            const process = await tx.production_process.create({
                data: {
                    consigneeWiseProdId,
                    stepName: processName,
                    stepType,
                    productionType: productionType,
                    startedAt: startDate,
                    expectedDaysTook: expectedDaysRequire,
                    expectedDaysTookDate: expectedEndDate,
                    plannedQuantity,
                    status: "IN_PROGRESS",
                    previousProcessId: previousProcessId || null,
                    totalPhase: totalPhase || 0,
                },
            });
            // 2. LOGIC BRANCHING
            if (!previousProcessId) {
                /* --- INITIAL STAGE: Consume Raw Materials from Warehouse --- */
                if (!selectedRawGoods || selectedRawGoods.length === 0) {
                    throw new Error("Raw materials required for the initial stage.");
                }
                for (const item of selectedRawGoods) {
                    const assignStock = await tx.process_assign_stock.findUnique({
                        where: { id: item.id },
                        include: { rawMaterial: true },
                    });
                    if (!assignStock || assignStock.availableQtyNos < item.quantity) {
                        throw new Error(`Insufficient stock for ${assignStock === null || assignStock === void 0 ? void 0 : assignStock.rawMaterial.itemName}`);
                    }
                    const weightToDecrement = new client_1.Decimal(item.quantity).mul(new client_1.Decimal(assignStock.rawMaterial.weightPerPcs || 0));
                    await tx.process_assign_stock.update({
                        where: { id: assignStock.id },
                        data: {
                            availableQtyNos: { decrement: item.quantity },
                            availableQtyKgs: { decrement: weightToDecrement },
                        },
                    });
                    await tx.production_raw_consumption.create({
                        data: {
                            productionProcessId: process.id,
                            rawMaterialId: assignStock.rawMaterialId,
                            consumedQty: item.quantity,
                            processAssignStockId: assignStock.id,
                        },
                    });
                }
                // Update the master PO remainder
                await tx.consignee_wise_production_remainder.update({
                    where: { consigneeWiseProdId },
                    data: {
                        remainingQtyNos: { decrement: plannedQuantity },
                        remainingTimeline: { decrement: expectedDaysRequire },
                    },
                });
            }
            else {
                /* --- SEQUENTIAL STAGE: Handover from Previous Stage --- */
                // A. Close the parent process
                await tx.production_process.update({
                    where: { id: previousProcessId },
                    data: {
                        status: "COMPLETED",
                        isFinished: true,
                        completedAt: new Date(),
                    },
                });
                // B. Update the parent's achievement record
                // We set finalQtyNos to 0 because the units have moved to the NEW process.
                await tx.achieved_qty_from_process.update({
                    where: { productionProcessId: previousProcessId },
                    data: {
                        achivedQtyNos: plannedQuantity, // Historical record of what was done
                        finalQtyNos: 0, // CLEAR available stock (it's moved forward)
                        status: "FINISHED",
                    },
                });
            }
            // 3. CREATE ACHIEVEMENT RECORD FOR THE NEW PROCESS
            // This is the only place where finalQtyNos will be > 0 now.
            await tx.achieved_qty_from_process.create({
                data: {
                    productionProcessId: process.id,
                    currentStageName: processName,
                    status: "UN_FINISHED",
                    finalQtyNos: plannedQuantity, // Current WIP (Work in Progress)
                },
            });
        });
        return (0, createdRes_1.default)(res, "Process initialized and inventory shifted forward.");
    }
    catch (error) {
        console.error("STAGES_ERROR:", error);
        return (0, internalServerError_1.default)(res, error.message || "Failed to initialize production stage.");
    }
};
exports.default = startProductionProcessCtrl;
