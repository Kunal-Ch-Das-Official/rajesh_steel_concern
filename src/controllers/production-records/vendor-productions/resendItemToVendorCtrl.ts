import { Request, Response } from "express";
import prisma from "../../../prisma";

import internalServerError from "../../../utils/responses/server-error/internalServerError";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import createdRes from "../../../utils/responses/success-res/createdRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";

const resendItemToVendorCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    /* ----------------------------- Param Validation ----------------------------- */

    const vendorProductionId = req.params.vendorProductionId;

    if (!vendorProductionId || typeof vendorProductionId !== "string") {
      return unprocessableRes(
        res,
        "Vendor production process id is required to proceed.",
      );
    }

    /* ----------------------------- Body Extraction ----------------------------- */

    const { sentDate, sentQty, remarks, truckNumber, transportProvider } =
      req.body as {
        sentDate?: Date | string;
        sentQty?: number | string;
        remarks?: string;
        truckNumber?: string;
        transportProvider?: string;
        
      };

    /* ----------------------------- Field Validation ----------------------------- */

    if (
      sentDate === undefined ||
      sentQty === undefined ||
      !truckNumber ||
      !transportProvider
    ) {
      return unprocessableRes(res, "All required fields must be provided.");
    }

    const numericQty = Number(sentQty);

    if (Number.isNaN(numericQty) || numericQty <= 0) {
      return badRequestRes(
        res,
        "Sent quantity must be a valid number greater than 0.",
      );
    }

    const parsedDate = new Date(sentDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return badRequestRes(res, "Invalid sent date provided.");
    }

    /* ----------------------------- Transaction Start ---------------------------- */

    const result = await prisma.$transaction(async (tx) => {
      const vendorRecord = await tx.vendor_production.findUnique({
        where: { id: vendorProductionId },
        include: {
          sent: true,
          productionProcessRel: {
            select: {
              plannedQuantity: true,
            },
          },
        },
      });

      if (!vendorRecord) {
        throw new Error("NOT_FOUND_VENDOR");
      }

      if (!vendorRecord.productionProcessRel) {
        throw new Error("MISSING_PROCESS_REL");
      }

      const plannedQty = Number(
        vendorRecord.productionProcessRel.plannedQuantity,
      );

      /* ----------------------------- Qty Validation ----------------------------- */

      if (numericQty > plannedQty) {
        throw new Error(
          `Sent quantity (${numericQty})Nos cannot exceed planned quantity (${plannedQty})Nos.`,
        );
      }

      const totalSent = (vendorRecord.sent ?? []).reduce(
        (acc, item) => acc + Number(item.sentQty),
        0,
      );

      if (totalSent + numericQty > plannedQty) {
        const toReduce = totalSent + numericQty - plannedQty;

        throw new Error(
          `Total sent quantity will become (${totalSent + numericQty})Nos which exceeds planned quantity (${plannedQty})Nos. Reduce ${toReduce}Nos to proceed.`,
        );
      }

      /* ----------------------------- Create Record ----------------------------- */

      const newRecord = await tx.vendor_sent_record.create({
        data: {
          vendorProductionId,
          sentDate: parsedDate,
          sentQty: numericQty,
          remarks: remarks?.trim() ?? "",
          truckNumber: truckNumber.trim(),
          transportProvider: transportProvider.trim(),
        },
      });

      return newRecord;
    });

    if (!result) {
      return notImplementedError(
        res,
        "Vendor sent record could not be created.",
      );
    }

    return createdRes(res, "New sent record has been created for vendor");
  } catch (error: unknown) {
    /* ----------------------------- Error Mapping ----------------------------- */

    if (error instanceof Error) {
      if (error.message === "NOT_FOUND_VENDOR") {
        return notFoundRes(res, "Vendor production record was not found.");
      }

      if (error.message === "MISSING_PROCESS_REL") {
        return notImplementedError(
          res,
          "Production process relation missing for vendor record.",
        );
      }

      if (
        error.message.includes("quantity") ||
        error.message.includes("Sent")
      ) {
        return badRequestRes(res, error.message);
      }

      return internalServerError(res, error.message);
    }

    return internalServerError(
      res,
      "Something went wrong, please try again later.",
    );
  }
};

export default resendItemToVendorCtrl;
