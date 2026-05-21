import { Request, Response } from "express";
import prisma from "../../../prisma";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import createdRes from "../../../utils/responses/success-res/createdRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import addDays from "../../../helper/summation-date/addDays";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import { Decimal } from "@prisma/client/runtime/client";

const startProductionProcessCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { consigneeWiseProdId }: { consigneeWiseProdId?: string } = req.params;
  const {
    processName,
    expectedDaysRequire,
    stepType,
    startedAt,
    plannedQuantity,
    selectedRawGoods,
    productionType,
    previousProcessId,
    totalPhase,
  } = req.body;

  /* ---------------- Basic Validation ---------------- */
  if (!consigneeWiseProdId)
    return badRequestRes(res, "Consignee Production ID is required.");
  if (!stepType || !startedAt || !plannedQuantity || !productionType) {
    return unprocessableRes(res, "Required fields are missing.");
  }

  const startDate = new Date(startedAt);

  try {
    await prisma.$transaction(async (tx) => {
      // 1. CREATE THE NEW PROCESS
      const expectedEndDate = addDays(startDate, expectedDaysRequire);
      const process = await tx.production_process.create({
        data: {
          consigneeWiseProdId,
          stepName: processName,
          stepType,
          productionType: productionType as any,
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
            throw new Error(
              `Insufficient stock for ${assignStock?.rawMaterial.itemName}`,
            );
          }

          const weightToDecrement = new Decimal(item.quantity).mul(
            new Decimal(assignStock.rawMaterial.weightPerPcs || 0),
          );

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
      } else {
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

    return createdRes(
      res,
      "Process initialized and inventory shifted forward.",
    );
  } catch (error: any) {
    console.error("STAGES_ERROR:", error);
    return internalServerError(
      res,
      error.message || "Failed to initialize production stage.",
    );
  }
};

export default startProductionProcessCtrl;
