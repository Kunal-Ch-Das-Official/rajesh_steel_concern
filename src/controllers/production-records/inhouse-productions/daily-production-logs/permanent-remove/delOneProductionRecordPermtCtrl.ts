import { Request, Response } from "express";
import notFoundRes from "../../../../../utils/responses/client-error/notFoundRes";
import prisma from "../../../../../prisma";
import notImplementedError from "../../../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../../../utils/responses/success-res/successRes";
import internalServerError from "../../../../../utils/responses/server-error/internalServerError";

/**
 * Permanently deletes a production record only if it is already marked as removed.
 * @route DELETE /api/production/:recordId/permanent
 */
const delOneProductionRecordPermtCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { recordId }: { recordId?: string } = req.params;

    // ✅ Validate recordId early
    if (!recordId || typeof recordId !== "string") {
      return notFoundRes(
        res,
        "Invalid or missing record ID. Please provide a valid record identifier.",
      );
    }

    // ✅ Check if the record exists
    const existingRecord = await prisma.inhouse_production.findUnique({
      where: { id: recordId },
    });

    if (!existingRecord) {
      return notFoundRes(
        res,
        "Production record not found. Please provide a valid record ID.",
      );
    }

    // ✅ Allow permanent deletion only if it was previously marked as removed
    if (!existingRecord.isRemoved) {
      return notImplementedError(
        res,
        "This record is not marked as removed. Please soft-delete it first before permanent removal.",
      );
    }

    // ✅ Perform deletion
    await prisma.inhouse_production.delete({
      where: { id: recordId },
    });

    return successRes(
      res,
      "Production record has been permanently deleted successfully.",
    );
  } catch (error: unknown) {
    console.error("Permanent deletion error:", error);

    return internalServerError(
      res,
      (error as Error).message ||
        "An unexpected error occurred while permanently deleting the record.",
    );
  }
};

export default delOneProductionRecordPermtCtrl;
