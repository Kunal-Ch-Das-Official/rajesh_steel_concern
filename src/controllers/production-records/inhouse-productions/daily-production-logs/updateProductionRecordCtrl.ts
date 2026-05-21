// controllers/updateProductionRecordCtrl.ts
import { v4 as uuid } from "uuid";
import { Request, Response } from "express";
import { z } from "zod";
import badRequestRes from "../../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../../utils/responses/client-error/unprocessableRes";
import notImplementedError from "../../../../utils/responses/server-error/notImplementedError";
import internalServerError from "../../../../utils/responses/server-error/internalServerError";

/**
 * Update controller for inhouse_production record.
 *
 * Flow:
 * 1. Validate the incoming body (all fields optional).
 * 2. Load existing production record by :recordId (include workingLabours).
 * 3. Merge provided fields with existing values (missing fields preserved).
 * 4. If labourDetails are provided, validate labour IDs, ensure totals match machine minutes,
 *    delete existing workingLabours and create new ones.
 * 5. Update production record inside a single transaction (atomic).
 *
 * NOTE: This code assumes your Prisma model uses string columns for numeric fields.
 *       If you change your Prisma schema to numeric types (Decimal/Float), adjust conversions.
 */

/* ------------------ Validation Schemas (Zod) ------------------ */
const LabourDetailUpdateSchema = z.object({
  labourId: z.string().min(1),
  workingHour: z.preprocess((v) => {
    if (typeof v === "string") return Number(v);
    if (typeof v === "number") return v;
    return 0;
  }, z.number().nonnegative()),
  dateOfWork: z
    .string()
    .optional()
    .refine((s) => {
      if (!s) return true;
      const d = new Date(s);
      return !isNaN(d.getTime());
    }, "Invalid labour-level dateOfWork"),
});

const UpdateRequestSchema = z.object({
  dateOfWork: z
    .string()
    .optional()
    .refine(
      (s) => {
        if (!s) return true;
        return !isNaN(new Date(s).getTime());
      },
      { message: "dateOfWork must be a valid ISO date string" },
    ),
  typeOfWork: z.string().optional(),
  machineId: z.string().optional(),
  producedQuantity: z
    .preprocess(
      (v) => (typeof v === "string" ? Number(v) : v),
      z.number().nonnegative(),
    )
    .optional(),
  rejection: z
    .preprocess(
      (v) => (typeof v === "string" ? Number(v) : v),
      z.number().nonnegative(),
    )
    .optional(),
  totalPlayingHours: z
    .preprocess(
      (v) => (typeof v === "string" ? Number(v) : v),
      z.number().nonnegative(),
    )
    .optional(),
  labourDetails: z.array(LabourDetailUpdateSchema).optional(),
  lowProductionReason: z.string().nullable().optional(),
});

/* ------------------ Helpers & constants ------------------ */
const WORKDAY_MINUTES = 540; // business rule (9 hours)

/** Parse ISO date, throws on invalid */
function parseISODateStrict(s: string): Date {
  const d = new Date(s);
  if (isNaN(d.getTime())) throw new Error("Invalid date");
  return d;
}

/* ------------------ Controller ------------------ */
const updateProductionRecordCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { recordId }: { recordId?: string } = req.params;
  if (!recordId) {
    return badRequestRes(res, "recordId param is required.");
  }

  // 1) validate request body (all optional)
  const parsed = UpdateRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    const msg = parsed.error.issues
      .map((iss) => {
        const path = (iss.path || []).join(".") || "body";
        return `${path}: ${iss.message}`;
      })
      .join("; ");
    return badRequestRes(res, `Invalid request body: ${msg}`);
  }
  const payload = parsed.data;

  try {
    // 2) fetch existing production record (must exist to update)
    const existing = await prisma.inhouse_production.findUnique({
      where: { id: recordId },
      include: {
        workingLabours: true,
      },
    });

    if (!existing) {
      return notFoundRes(res, "Production record not found.");
    }

    // 3) Build merged values: use provided values or fall back to existing ones
    // Note: existing fields may be strings in DB; we normalize to numbers/dates for validation,
    // and later convert to string when writing to DB to match your current schema.
    const merged = {
      dateOfWork: payload.dateOfWork
        ? parseISODateStrict(payload.dateOfWork)
        : existing.dateOfWork
          ? new Date(existing.dateOfWork)
          : null,
      typeOfWork: payload.typeOfWork ?? existing.typeOfWork,
      machineId: payload.machineId ?? "",
      producedQuantityNum:
        payload.producedQuantity !== undefined
          ? Number(payload.producedQuantity)
          : Number(existing.producedQuantity || 0),
      rejectionNum:
        payload.rejection !== undefined
          ? Number(payload.rejection)
          : Number(existing.rejection || 0),
      totalPlayingHoursNum:
        payload.totalPlayingHours !== undefined
          ? Number(payload.totalPlayingHours)
          : Number(existing.totalPlayingHours || 0),
      lowProductionReason:
        payload.lowProductionReason === undefined
          ? existing.lowProductionReason
          : payload.lowProductionReason, // allow null
      labourDetails: payload.labourDetails ?? null, // if null, means user didn't update labourDetails
    };

    // 4) Basic business validations
    if (merged.producedQuantityNum === 0 && !merged.lowProductionReason) {
      return unprocessableRes(
        res,
        "Reason for absent/low production is required when producedQuantity is zero.",
      );
    }
    const totalProducedCount = merged.producedQuantityNum - merged.rejectionNum;
    if (totalProducedCount < 0) {
      return badRequestRes(
        res,
        "rejection cannot be greater than producedQuantity.",
      );
    }

    // 5) Verify machine exists (if changed or existing machineId must still exist)
    const machineToCheckId = merged.machineId;
    const machine = await prisma.machine_list.findUnique({
      where: { id: machineToCheckId },
    });
    if (!machine) {
      return notFoundRes(res, "Machine not found. Please check machineId.");
    }

    // 6) If labourDetails provided -> validate labour IDs, sum minutes etc.
    let workingLaboursCreatePayload: any[] | null = null; // null means leave previous labour rows untouched
    let computedEachItemMinutes = 0;
    let computedEachItemHours = 0;
    let computedAggregateWages = 0;
    let computedCostPerItem = 0;
    const totalPlayingMinutes = Math.round(merged.totalPlayingHoursNum * 60);

    if (merged.labourDetails) {
      // dedupe labour IDs
      const labourIds = merged.labourDetails.map((l) => l.labourId);
      const uniqueLabourIds = Array.from(new Set(labourIds));
      if (uniqueLabourIds.length === 0) {
        return badRequestRes(
          res,
          "labourDetails must include at least one labourId.",
        );
      }

      // verify labour existence
      const existingLabours = await prisma.labour_details.findMany({
        where: { id: { in: uniqueLabourIds } },
      });
      if (existingLabours.length !== uniqueLabourIds.length) {
        const found = new Set(existingLabours.map((l: any) => l.id));
        const missing = uniqueLabourIds.filter((id) => !found.has(id));
        return notFoundRes(res, `Labour IDs not found: ${missing.join(", ")}`);
      }

      // sum minutes and create per-labour minute map
      const labourMinutesMap: Record<string, number> = {};
      let sumWorkingMinutes = 0;
      for (const ld of merged.labourDetails) {
        const mins = Math.round(Number(ld.workingHour) * 60);
        if (!Number.isFinite(mins) || mins < 0) {
          return badRequestRes(
            res,
            `Invalid workingHour for labour ${ld.labourId}`,
          );
        }
        labourMinutesMap[ld.labourId] =
          (labourMinutesMap[ld.labourId] || 0) + mins;
        sumWorkingMinutes += mins;
      }

      // require equality of minutes (machine vs labour)
      if (sumWorkingMinutes !== totalPlayingMinutes) {
        return unprocessableRes(
          res,
          `Total labour working minutes (${sumWorkingMinutes}) do not match machine running minutes (${totalPlayingMinutes}).`,
        );
      }

      // compute each item times & wages (wage rules reused from your create flow)
      computedEachItemMinutes =
        totalProducedCount > 0 ? totalPlayingMinutes / totalProducedCount : 0;
      computedEachItemHours = computedEachItemMinutes / 60;

      // wage calculation -- fetch labour details to compute wages precisely
      // (we already fetched existingLabours)
      for (const lab of existingLabours) {
        const dailyWageNum = Number((lab as any).dailyWage ?? 0);
        const isFixedWage = Boolean((lab as any).isFixedWage ?? false);
        if (!Number.isFinite(dailyWageNum) || dailyWageNum <= 0) {
          continue;
        }
        const minsWorked = labourMinutesMap[lab.id] ?? 0;
        if (isFixedWage) {
          computedAggregateWages += dailyWageNum;
        } else {
          computedAggregateWages +=
            (dailyWageNum / WORKDAY_MINUTES) * minsWorked;
        }
      }

      computedCostPerItem =
        totalProducedCount > 0
          ? computedAggregateWages / totalProducedCount
          : 0;

      // prepare create payload for nested workingLabours (note DB expects workingHour as string)
      workingLaboursCreatePayload = merged.labourDetails.map((d) => {
        const labourDate = d.dateOfWork
          ? parseISODateStrict(d.dateOfWork)
          : (merged.dateOfWork ?? new Date());
        return {
          id: uuid(),
          isAbsent: false,
          workingHour: String(Number(d.workingHour || 0)), // DB expects string
          dateOfWork: labourDate,
          labour: { connect: { id: d.labourId } },
        };
      });
    } else {
      // labourDetails not provided in payload -> keep existing workingLabours. But we still compute eachItem fields from existing DB if needed.
      // If you want to recompute eachItemMinutes/cost based on existing labour rows, you can implement that here.
      // For now, we'll use existing fields from DB if present.
      computedEachItemMinutes = existing.eachItemTimeTook
        ? Number(existing.eachItemTimeTook) * 60
        : 0; // if existing eachItemTimeTook stored as hours
      computedEachItemHours = existing.eachItemTimeTook
        ? Number(existing.eachItemTimeTook)
        : 0;
      computedAggregateWages = Number(existing.totalLabourCharges ?? 0);
      computedCostPerItem = Number(existing.costPerPiece ?? 0);
    }

    // 7) Build update payload - convert numeric values to strings to match DB schema
    const updateData: any = {
      typeOfWork: merged.typeOfWork,
      machineId: merged.machineId,
      // store numeric fields as strings (because your schema expects strings)
      producedQuantity: String(merged.producedQuantityNum),
      rejection: String(merged.rejectionNum),
      totalProducedItem: String(totalProducedCount),
      dateOfWork: merged.dateOfWork,
      totalPlayingHours: String(merged.totalPlayingHoursNum),
      lowProductionReason: merged.lowProductionReason ?? null,
      eachItemTimeTook: String(computedEachItemHours), // we keep your existing single field eachItemTimeTook as hours (string)
      costPerPiece: String(computedCostPerItem),
      totalLabourCharges: String(computedAggregateWages),
    };

    // If labourDetails provided, we'll delete existing workingLabours and recreate
    // otherwise leave workingLabours untouched
    const updatedRecord = await prisma.$transaction(async (tx) => {
      // If labourDetails provided -> delete existing workingLabours for this production
      if (workingLaboursCreatePayload) {
        await tx.inhouse_production_labour.deleteMany({
          where: { productionId: recordId },
        });
      }

      // Now update the production row
      const updated = await tx.inhouse_production.update({
        where: { id: recordId },
        data: {
          ...updateData,
          // nested create if labourDetails provided
          ...(workingLaboursCreatePayload
            ? {
                workingLabours: {
                  create: workingLaboursCreatePayload,
                },
              }
            : {}),
        },
        include: {
          // machineDetails: true,
          workingLabours: { include: { labour: true } },
        },
      });

      return updated;
    });

    if (!updatedRecord) {
      return notImplementedError(res, "Unable to update production record.");
    }

    return <any>res.status(200).json({
      success: true,
      message: "Production record updated successfully.",
      data: updatedRecord,
      meta: {
        eachItemMinutes: computedEachItemMinutes,
        eachItemHours: computedEachItemHours,
        aggregateWages: computedAggregateWages,
        costPerItem: computedCostPerItem,
      },
    });
  } catch (error: unknown) {
    console.error("updateProductionRecordCtrl error:", error);
    const message =
      error instanceof Error ? error.message : "Unexpected server error";
    return internalServerError(res, message);
  }
};

export default updateProductionRecordCtrl;
