import { Request, Response } from "express";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts

import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import successRes from "../../../utils/responses/success-res/successRes";

/**
 * Permanently deletes (hard deletes) multiple machine records.
 * Allowed only if the records are already marked as removed (isRemoved = true).
 * @route DELETE /api/machines/permanent
 * @body { machineIds: string[] }
 */
const removeManyMachinePermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { machineIds } = req.body;

    // ✅ Validate request body
    if (!Array.isArray(machineIds) || machineIds.length === 0) {
      return badRequestRes(
        res,
        "Invalid or missing 'machineIds'. Expected a non-empty array of IDs."
      );
    }

    // ✅ Fetch all existing machines
    const existingMachines = await prisma.machine_list.findMany({
      where: { id: { in: machineIds } },
    });

    if (existingMachines.length === 0) {
      return notFoundRes(
        res,
        "No matching machine records found for the provided IDs."
      );
    }

    // ✅ Detect missing IDs
    const foundIds = existingMachines.map((m) => m.id);
    const missingIds = machineIds.filter((id) => !foundIds.includes(id));
    if (missingIds.length > 0) {
      return notFoundRes(
        res,
        `Some machine IDs were not found: ${missingIds.join(", ")}`
      );
    }

    // ✅ Only allow deletion for machines already soft-removed
    const notYetRemoved = existingMachines.filter((m) => !m.isRemoved);
    if (notYetRemoved.length > 0) {
      const machineNames = notYetRemoved
        .map((m) => m.machineName || m.id)
        .join(", ");
      return notImplementedError(
        res,
        `The following machines are not marked as removed and cannot be permanently deleted: ${machineNames}. Please soft-delete them first.`
      );
    }

    // ✅ Perform permanent deletion in a single transaction
    const deletedRecords = await prisma.$transaction(
      existingMachines.map((m) =>
        prisma.machine_list.delete({
          where: { id: m.id },
        })
      )
    );

    if (!deletedRecords || deletedRecords.length === 0) {
      return notImplementedError(
        res,
        "No records were deleted. Please try again later."
      );
    }

    // ✅ Return success
    return successRes(
      res,
      `${deletedRecords.length} machine record(s) permanently deleted successfully.`
    );
  } catch (error: unknown) {
    console.error("Permanent machine deletion error:", error);

    return internalServerError(
      res,
      (error as Error).message ||
        "An unexpected error occurred while permanently deleting machine records."
    );
  }
};

export default removeManyMachinePermtCtrl;
