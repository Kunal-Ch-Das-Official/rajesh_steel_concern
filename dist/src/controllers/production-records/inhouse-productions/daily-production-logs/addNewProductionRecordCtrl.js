"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const zod_1 = require("zod");
const badRequestRes_1 = __importDefault(require("../../../../utils/responses/client-error/badRequestRes"));
const unprocessableRes_1 = __importDefault(require("../../../../utils/responses/client-error/unprocessableRes"));
const prisma_1 = __importDefault(require("../../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../../../utils/responses/server-error/internalServerError"));
/* ---------------- CONFIG ---------------- */
/* ---------------- Validation ---------------- */
const LabourDetailSchema = zod_1.z.object({
    labourId: zod_1.z.string().min(1),
    machineId: zod_1.z.string().nullable().optional(),
    workingHour: zod_1.z.coerce.number().min(0),
    dateOfWork: zod_1.z.string().optional(),
});
const RequestBodySchema = zod_1.z
    .object({
    productionProcessId: zod_1.z.string().min(1),
    dateOfWork: zod_1.z.coerce.date(),
    typeOfWork: zod_1.z.string().trim().min(1),
    producedQuantity: zod_1.z.coerce.number().min(0),
    rejection: zod_1.z.coerce.number().min(0),
    totalPlayingHours: zod_1.z.coerce.number().min(0),
    isTeamWork: zod_1.z.boolean().default(false),
    labourDetails: zod_1.z.array(LabourDetailSchema).min(1),
    lowProductionReason: zod_1.z.string().trim().nullable().optional(),
})
    .superRefine((data, ctx) => {
    const playingMinutes = Math.round(data.totalPlayingHours * 60);
    const labourMinutes = data.labourDetails.reduce((acc, ld) => acc + Math.round(ld.workingHour * 60), 0);
    /* ---------- TEAM WORK MODE ---------- */
    if (data.isTeamWork === true) {
        for (const labour of data.labourDetails) {
            const minutes = Math.round(labour.workingHour * 60);
            if (minutes !== playingMinutes) {
                ctx.addIssue({
                    code: "custom",
                    message: "In teamwork mode each labour must match machine playing hours.",
                    path: ["labourDetails"],
                });
                break;
            }
        }
    }
    else {
        /* ---------- SEQUENTIAL MODE ---------- */
        if (labourMinutes !== playingMinutes) {
            ctx.addIssue({
                code: "custom",
                message: "Total labour working time must equal machine playing time.",
                path: ["labourDetails"],
            });
        }
    }
});
/* ---------------- Utils ---------------- */
const ensureValidDate = (d) => {
    if (Number.isNaN(d.getTime())) {
        throw new Error("Invalid date");
    }
    return d;
};
/* ---------------- Controller ---------------- */
const addNewProductionRecordCtrl = async (req, res) => {
    const parsed = RequestBodySchema.safeParse(req.body);
    if (!parsed.success) {
        const msg = parsed.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join("; ");
        return (0, badRequestRes_1.default)(res, msg);
    }
    const body = parsed.data;
    try {
        const producedQty = Number(body.producedQuantity);
        const rejectionQty = Number(body.rejection);
        if (rejectionQty > producedQty) {
            return (0, badRequestRes_1.default)(res, "Rejection cannot exceed produced quantity.");
        }
        if (producedQty === 0 && !body.lowProductionReason) {
            return (0, unprocessableRes_1.default)(res, "Low production reason required when quantity is zero.");
        }
        const netProduced = producedQty - rejectionQty;
        const playingMinutes = Math.round(body.totalPlayingHours * 60);
        /* ---------------- Extract Machines ---------------- */
        const machineIds = [
            ...new Set(body.labourDetails
                .map((l) => l.machineId)
                .filter((id) => Boolean(id))),
        ];
        /* ---------------- Fetch Dependencies ---------------- */
        const [machines, process, labours] = await Promise.all([
            prisma_1.default.machine_list.findMany({
                where: { id: { in: machineIds } },
            }),
            prisma_1.default.production_process.findUnique({
                where: { id: body.productionProcessId },
                include: {
                    inhouseProductionRel: true,
                },
            }),
            prisma_1.default.labour_details.findMany({
                where: {
                    id: { in: [...new Set(body.labourDetails.map((l) => l.labourId))] },
                },
            }),
        ]);
        if (machineIds.length !== machines.length) {
            return (0, notFoundRes_1.default)(res, "One or more machines not found.");
        }
        if (!process)
            return (0, notFoundRes_1.default)(res, "Production process not found.");
        if (process.isFinished) {
            return (0, unprocessableRes_1.default)(res, "The entire production process is already finished.");
        }
        /* ---------------- Wage Calculation ---------------- */
        const labourMap = new Map(labours.map((l) => [l.id, l]));
        const labourMinutesMap = new Map();
        body.labourDetails.forEach((ld) => {
            var _a;
            const minutes = Math.round(ld.workingHour * 60);
            labourMinutesMap.set(ld.labourId, ((_a = labourMinutesMap.get(ld.labourId)) !== null && _a !== void 0 ? _a : 0) + minutes);
        });
        let totalWages = 0;
        labourMinutesMap.forEach((minutes, labourId) => {
            var _a;
            const labour = labourMap.get(labourId);
            if (!labour) {
                throw new Error(`Labour ${labourId} not found`);
            }
            const dailyWage = Number((_a = labour.dailyWage) !== null && _a !== void 0 ? _a : 0);
            const hoursWorked = Number(minutes / 60) > 8 ? Number(minutes / 60) - 1 : minutes / 60;
            const hourlyRate = dailyWage / 8;
            let wage = Number(hourlyRate) * Number(hoursWorked);
            if (hoursWorked >= 8) {
                wage += 75;
            }
            totalWages += wage;
        });
        const eachItemMinutes = netProduced > 0 ? playingMinutes / netProduced : 0;
        const costPerPiece = netProduced > 0 ? totalWages / netProduced : 0;
        /* ---------------- Transaction ---------------- */
        const production = await prisma_1.default.$transaction(async (tx) => {
            var _a;
            const record = await tx.inhouse_production.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    processId: process.id,
                    typeOfWork: body.typeOfWork,
                    producedQuantity: producedQty,
                    rejection: rejectionQty,
                    totalProducedItem: netProduced,
                    dateOfWork: ensureValidDate(body.dateOfWork),
                    totalPlayingHours: body.totalPlayingHours.toString(),
                    isTeamWork: body.isTeamWork,
                    lowProductionReason: (_a = body.lowProductionReason) !== null && _a !== void 0 ? _a : null,
                    eachItemTimeTook: (eachItemMinutes / 60).toString(),
                    costPerPiece: costPerPiece.toString(),
                    totalLabourCharges: totalWages.toString(),
                    workingLabours: {
                        create: body.labourDetails.map((ld) => {
                            var _a;
                            return ({
                                id: (0, uuid_1.v4)(),
                                labourId: ld.labourId,
                                machineId: (_a = ld.machineId) !== null && _a !== void 0 ? _a : null,
                                workingHour: ld.workingHour.toString(),
                                dateOfWork: ld.dateOfWork
                                    ? ensureValidDate(new Date(ld.dateOfWork))
                                    : body.dateOfWork,
                                isAbsent: false,
                            });
                        }),
                    },
                },
            });
            const finalAchievedQtyNos = record.producedQuantity - record.rejection;
            await tx.achieved_qty_from_process.update({
                where: {
                    productionProcessId: process.id,
                },
                data: {
                    achivedQtyNos: {
                        increment: record.producedQuantity,
                    },
                    rejectionQty: {
                        increment: record.rejection,
                    },
                    finalQtyNos: {
                        increment: finalAchievedQtyNos,
                    },
                    status: process.productionType === "FULL_PRODUCTION"
                        ? "FINISHED"
                        : "UN_FINISHED",
                },
            });
            return record;
        });
        res.status(201).json({
            success: true,
            data: production,
        });
    }
    catch (err) {
        console.error("Production creation error:", err);
        return (0, internalServerError_1.default)(res, err instanceof Error ? err.message : "Unexpected error");
    }
};
exports.default = addNewProductionRecordCtrl;
