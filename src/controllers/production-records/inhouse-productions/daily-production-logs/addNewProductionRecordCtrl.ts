import { v4 as uuid } from "uuid";
import { Request, Response } from "express";
import { z } from "zod";
import badRequestRes from "../../../../utils/responses/client-error/badRequestRes";
import unprocessableRes from "../../../../utils/responses/client-error/unprocessableRes";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../../../utils/responses/server-error/internalServerError";

/* ---------------- CONFIG ---------------- */

/* ---------------- Validation ---------------- */

const LabourDetailSchema = z.object({
  labourId: z.string().min(1),
  machineId: z.string().nullable().optional(),
  workingHour: z.coerce.number().min(0),
  dateOfWork: z.string().optional(),
});

const RequestBodySchema = z
  .object({
    productionProcessId: z.string().min(1),
    dateOfWork: z.coerce.date(),
    typeOfWork: z.string().trim().min(1),

    producedQuantity: z.coerce.number().min(0),
    rejection: z.coerce.number().min(0),

    totalPlayingHours: z.coerce.number().min(0),

    isTeamWork: z.boolean().default(false),

    labourDetails: z.array(LabourDetailSchema).min(1),

    lowProductionReason: z.string().trim().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    const playingMinutes = Math.round(data.totalPlayingHours * 60);

    const labourMinutes = data.labourDetails.reduce(
      (acc, ld) => acc + Math.round(ld.workingHour * 60),
      0,
    );

    /* ---------- TEAM WORK MODE ---------- */

    if (data.isTeamWork === true) {
      for (const labour of data.labourDetails) {
        const minutes = Math.round(labour.workingHour * 60);

        if (minutes !== playingMinutes) {
          ctx.addIssue({
            code: "custom",
            message:
              "In teamwork mode each labour must match machine playing hours.",
            path: ["labourDetails"],
          });

          break;
        }
      }
    } else {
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

const ensureValidDate = (d: Date): Date => {
  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid date");
  }
  return d;
};

/* ---------------- Controller ---------------- */

const addNewProductionRecordCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = RequestBodySchema.safeParse(req.body);

  if (!parsed.success) {
    const msg = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    return badRequestRes(res, msg);
  }

  const body = parsed.data;

  try {
    const producedQty = Number(body.producedQuantity);
    const rejectionQty = Number(body.rejection);

    if (rejectionQty > producedQty) {
      return badRequestRes(res, "Rejection cannot exceed produced quantity.");
    }

    if (producedQty === 0 && !body.lowProductionReason) {
      return unprocessableRes(
        res,
        "Low production reason required when quantity is zero.",
      );
    }

    const netProduced = producedQty - rejectionQty;
    const playingMinutes = Math.round(body.totalPlayingHours * 60);

    /* ---------------- Extract Machines ---------------- */

    const machineIds = [
      ...new Set(
        body.labourDetails
          .map((l) => l.machineId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    /* ---------------- Fetch Dependencies ---------------- */

    const [machines, process, labours] = await Promise.all([
      prisma.machine_list.findMany({
        where: { id: { in: machineIds } },
      }),

      prisma.production_process.findUnique({
        where: { id: body.productionProcessId },
        include: {
          inhouseProductionRel: true,
        },
      }),

      prisma.labour_details.findMany({
        where: {
          id: { in: [...new Set(body.labourDetails.map((l) => l.labourId))] },
        },
      }),
    ]);

    if (machineIds.length !== machines.length) {
      return notFoundRes(res, "One or more machines not found.");
    }

    if (!process) return notFoundRes(res, "Production process not found.");

    if (process.isFinished) {
      return unprocessableRes(
        res,
        "The entire production process is already finished.",
      );
    }

    /* ---------------- Wage Calculation ---------------- */

    const labourMap = new Map(labours.map((l) => [l.id, l]));
    const labourMinutesMap = new Map<string, number>();

    body.labourDetails.forEach((ld) => {
      const minutes = Math.round(ld.workingHour * 60);

      labourMinutesMap.set(
        ld.labourId,
        (labourMinutesMap.get(ld.labourId) ?? 0) + minutes,
      );
    });

    let totalWages = 0;

    labourMinutesMap.forEach((minutes, labourId) => {
      const labour = labourMap.get(labourId);

      if (!labour) {
        throw new Error(`Labour ${labourId} not found`);
      }

      const dailyWage = Number(labour.dailyWage ?? 0);

      const hoursWorked =
        Number(minutes / 60) > 8 ? Number(minutes / 60) - 1 : minutes / 60;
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

    const production = await prisma.$transaction(async (tx) => {
      const record = await tx.inhouse_production.create({
        data: {
          id: uuid(),
          processId: process.id,
          typeOfWork: body.typeOfWork,
          producedQuantity: producedQty,
          rejection: rejectionQty,
          totalProducedItem: netProduced,
          dateOfWork: ensureValidDate(body.dateOfWork),
          totalPlayingHours: body.totalPlayingHours.toString(),
          isTeamWork: body.isTeamWork,
          lowProductionReason: body.lowProductionReason ?? null,
          eachItemTimeTook: (eachItemMinutes / 60).toString(),
          costPerPiece: costPerPiece.toString(),
          totalLabourCharges: totalWages.toString(),

          workingLabours: {
            create: body.labourDetails.map((ld) => ({
              id: uuid(),
              labourId: ld.labourId,
              machineId: ld.machineId ?? null,
              workingHour: ld.workingHour.toString(),
              dateOfWork: ld.dateOfWork
                ? ensureValidDate(new Date(ld.dateOfWork))
                : body.dateOfWork,

              isAbsent: false,
            })),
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
          status:
            process.productionType === "FULL_PRODUCTION"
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
  } catch (err) {
    console.error("Production creation error:", err);

    return internalServerError(
      res,
      err instanceof Error ? err.message : "Unexpected error",
    );
  }
};

export default addNewProductionRecordCtrl;
