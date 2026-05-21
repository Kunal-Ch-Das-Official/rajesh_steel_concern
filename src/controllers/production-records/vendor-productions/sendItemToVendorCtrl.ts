import { Request, Response } from "express";
import prisma from "../../../prisma";

import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import createdRes from "../../../utils/responses/success-res/createdRes";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";

import addDays from "../../../helper/summation-date/addDays";

/* -------------------------------------------------------------------------- */
/*                               Helper Utils                                 */
/* -------------------------------------------------------------------------- */

const isValidDate = (value: unknown): boolean => {
  const date = new Date(value as string);
  return !Number.isNaN(date.getTime());
};

const safeNumber = (value: unknown): number => {
  const num = Number(value);
  return Number.isFinite(num) ? num : NaN;
};

const sanitizeString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

/* -------------------------------------------------------------------------- */
/*                                CONTROLLER                                  */
/* -------------------------------------------------------------------------- */

const sendItemToVendorCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    /* ----------------------------- Param Parsing ----------------------------- */

    const { processId }: { processId?: string } = req.params;

    if (!processId) {
      return unprocessableRes(res, "Process ID is required.");
    }

    /* ----------------------------- Body Parsing ------------------------------ */

    const {
      vendorId,
      quantitySent,
      sentDate,
      rate,
      remarks,
      expectedDays,
      transportProvider,
      truckNumber,
    } = req.body as Record<string, unknown>;

    if (!vendorId) {
      return unprocessableRes(res, "Vendor ID is required.");
    }

    /* ----------------------------- Numeric Checks ---------------------------- */

    const normalizedQty = safeNumber(quantitySent);
    const normalizedRate = safeNumber(rate);
    const normalizedExpectedDays = safeNumber(expectedDays);

    if (!normalizedQty || normalizedQty <= 0) {
      return unprocessableRes(
        res,
        "Quantity sent must be a valid number greater than zero.",
      );
    }

    if (Number.isNaN(normalizedRate) || normalizedRate < 0) {
      return unprocessableRes(res, "Rate must be a valid number.");
    }

    if (Number.isNaN(normalizedExpectedDays) || normalizedExpectedDays < 0) {
      return unprocessableRes(res, "Expected days must be valid.");
    }

    /* ------------------------------ Date Check ------------------------------- */

    if (!sentDate || !isValidDate(sentDate)) {
      return unprocessableRes(res, "Invalid sent date.");
    }

    const normalizedSentDate = new Date(sentDate as string);

    /* ----------------------------- String Fields ----------------------------- */

    const sanitizedRemarks = sanitizeString(remarks);
    const sanitizedTruck = sanitizeString(truckNumber);
    const sanitizedTransport = sanitizeString(transportProvider);

    /* --------------------------- Expected Delivery --------------------------- */

    const expectedDeliveryDate = addDays(
      normalizedSentDate,
      normalizedExpectedDays,
    );

    if (!expectedDeliveryDate || Number.isNaN(expectedDeliveryDate.getTime())) {
      return unprocessableRes(res, "Failed to calculate expected delivery.");
    }

    /* ---------------------------- TRANSACTION -------------------------------- */

    await prisma.$transaction(async (tx) => {
      /* ---------- Process Validation ---------- */

      const process = await tx.production_process.findUnique({
        where: { id: processId },
        select: { plannedQuantity: true },
      });

      if (!process) {
        throw new Error("PROCESS_NOT_FOUND");
      }

      /* ---------- Vendor Validation ---------- */

      const vendor = await tx.users_data.findFirst({
        where: {
          id: vendorId as string,
          role: "VENDOR",
        },
        select: { id: true },
      });

      if (!vendor) {
        throw new Error("VENDOR_INVALID");
      }

      /* ---------- Total Quantity Validation ---------- */

      const existingVendorProductions = await tx.vendor_production.findMany({
        where: { processId },
        include: { sent: true },
      });

      const totalAlreadySent = existingVendorProductions.reduce(
        (acc, vp) =>
          acc +
          (vp.sent ?? []).reduce(
            (innerAcc, s) => innerAcc + Number(s.sentQty),
            0,
          ),
        0,
      );

      if (totalAlreadySent + normalizedQty > Number(process.plannedQuantity)) {
        const overflow =
          totalAlreadySent + normalizedQty - Number(process.plannedQuantity);

        throw new Error(
          `Total sent quantity would exceed planned quantity. Reduce ${overflow} Nos.`,
        );
      }

      /* ---------- Create Vendor Production ---------- */

      const vendorProduction = await tx.vendor_production.create({
        data: {
          processId,
          vendorId: vendorId as string,
          rate: normalizedRate,
          expectedDays: normalizedExpectedDays,
          calculateExpectedDate: expectedDeliveryDate,
        },
      });

      /* ---------- Create Sent Record ---------- */

      await tx.vendor_sent_record.create({
        data: {
          vendorProductionId: vendorProduction.id,
          sentDate: normalizedSentDate,
          sentQty: normalizedQty,
          remarks: sanitizedRemarks,
          truckNumber: sanitizedTruck,
          transportProvider: sanitizedTransport,
        },
      });
    });

    /* ------------------------------ RESPONSE ------------------------------- */

    return createdRes(
      res,
      "Vendor production record has been successfully created.",
    );
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "PROCESS_NOT_FOUND") {
        return notFoundRes(res, "Production process not found.");
      }

      if (error.message === "VENDOR_INVALID") {
        return unprocessableRes(res, "Vendor does not exist or role mismatch.");
      }

      if (error.message.includes("exceed")) {
        return badRequestRes(res, error.message);
      }

      return internalServerError(res, error.message);
    }

    return internalServerError(
      res,
      "Something went wrong while sending item to vendor.",
    );
  }
};

export default sendItemToVendorCtrl;
