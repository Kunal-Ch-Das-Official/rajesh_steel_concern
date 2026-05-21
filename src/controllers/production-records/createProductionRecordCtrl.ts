import { Request, Response } from "express";
import prisma from "../../prisma";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import conflictRes from "../../utils/responses/client-error/conflictRes";
import createdRes from "../../utils/responses/success-res/createdRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import { v4 as uuid } from "uuid";
import { Decimal } from "@prisma/client/runtime/client";
import calculateDays from "../../helper/day-extractor/dayExtractor";

const createProductionRecordCtrl = async (req: Request, res: Response) => {
  const { purchaseOrderId }: { purchaseOrderId?: string } = req.params;
  const {
    consigneeDetails,
  }: {
    consigneeDetails: {
      consigneeId: string;
      location: string;
      quantity: number;
      quantityType: "SET" | "NOS";
      startDate: Date | string;
      deliveryDate: Date | string;
      state: string;
      rate: Decimal | number;
    }[];
  } = req.body;

  try {
    /* ------------------------- VALIDATIONS ------------------------- */
    if (!purchaseOrderId)
      return badRequestRes(res, "Purchase Order ID is required.");

    if (
      !consigneeDetails ||
      !Array.isArray(consigneeDetails) ||
      consigneeDetails.length === 0
    ) {
      return badRequestRes(
        res,
        "At least one consignee must be selected to start production.",
      );
    }

    /* ------------------------- FETCH & VERIFY PO ------------------------- */
    const purchaseOrder = await prisma.purchase_orders.findUnique({
      where: { id: purchaseOrderId },
      include: {
        itemRelation: true,
        productionRecord: true,
      },
    });

    if (!purchaseOrder) return notFoundRes(res, "Purchase order not found.");
    if (purchaseOrder.isCanceled)
      return badRequestRes(res, "Cannot start production for a cancelled PO.");
    if (purchaseOrder.productionRecord)
      return conflictRes(res, "Production already started for this PO.");
    if (!purchaseOrder.itemRelation)
      return badRequestRes(res, "PO has no product assigned.");

    /* ------------------------- DB TRANSACTION ------------------------- */
    await prisma.$transaction(async (tx) => {
      // 1. Create Production Record & Selected Consignee Records
      const productionRecord = await tx.production_record.create({
        data: {
          purchaseOrderId: purchaseOrder.id,
          catalogueId: purchaseOrder.itemRelation!.id,
          consigneeWiseProductionRecord: {
            create: consigneeDetails.map((c) => ({
              id: uuid(),
              consigneeId: c.consigneeId,
              location: c.location,
              quantity: c.quantity,
              quantityType: c.quantityType,
              startDate: new Date(c.startDate),
              deliveryDate: new Date(c.deliveryDate),
              deliveryTimeline: calculateDays(
                String(c.startDate),
                String(c.deliveryDate),
              ),
              state: c.state,
              rate: new Decimal(c.rate || 0),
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

    return createdRes(
      res,
      "Production record initiated. You can now allocate stock manually.",
    );
  } catch (error) {
    console.error("PRODUCTION_RECORD_ERROR:", error);
    return internalServerError(
      res,
      error instanceof Error ? error.message : "An unexpected error occurred.",
    );
  }
};

export default createProductionRecordCtrl;
