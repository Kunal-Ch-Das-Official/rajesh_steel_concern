import { Request, Response } from "express";
import badRequestRes from "../../../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../../../prisma";
import notFoundRes from "../../../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../../../utils/responses/client-error/unprocessableRes";
import notImplementedError from "../../../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../../../utils/responses/success-res/successRes";
import internalServerError from "../../../../../utils/responses/server-error/internalServerError";

/**
 * Permanently deletes multiple production records
 * — Only if each is already marked as removed.
 * @route DELETE /api/production/permanent
 * @body { recordIds: string[] }
 */
const delManyProductionRecordPermtCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { recordIds } = req.body;

    // ✅ Validate body input
    if (!Array.isArray(recordIds) || recordIds.length === 0) {
      return badRequestRes(
        res,
        "Invalid or missing record IDs. Expecting a non-empty array of IDs.",
      );
    }

    // ✅ Fetch all existing records for given IDs
    const existingRecords = await prisma.inhouse_production.findMany({
      where: { id: { in: recordIds } },
    });

    // ✅ Handle missing records
    const foundIds = existingRecords.map((r) => r.id);
    const missingIds = recordIds.filter((id) => !foundIds.includes(id));
    if (missingIds.length > 0) {
      return notFoundRes(
        res,
        `Some records were not found: ${missingIds.join(", ")}`,
      );
    }

    // ✅ Filter out records that are not yet marked as removed
    const notRemovedRecords = existingRecords.filter((r) => !r.isRemoved);
    if (notRemovedRecords.length > 0) {
      const names = notRemovedRecords
        .map((r) => r.typeOfWork || r.id)
        .join(", ");
      return unprocessableRes(
        res,
        `The following records are not marked as removed: ${names}. Please soft-delete them first.`,
      );
    }

    // ✅ Perform deletion in a single transaction for safety
    const deleteResult = await prisma.$transaction(
      recordIds.map((id) =>
        prisma.inhouse_production.delete({
          where: { id },
        }),
      ),
    );

    if (!deleteResult || deleteResult.length === 0) {
      return notImplementedError(
        res,
        "No records were deleted. Please try again later.",
      );
    }

    return successRes(
      res,
      `${deleteResult.length} production record(s) have been permanently deleted successfully.`,
    );
  } catch (error: unknown) {
    console.error("Permanent multi-delete error:", error);

    return internalServerError(
      res,
      (error as Error).message ||
        "An unexpected error occurred while permanently deleting production records.",
    );
  }
};

export default delManyProductionRecordPermtCtrl;
