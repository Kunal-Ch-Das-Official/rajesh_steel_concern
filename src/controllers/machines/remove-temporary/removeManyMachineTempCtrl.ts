import { Request, Response } from "express";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts

import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import successRes from "../../../utils/responses/success-res/successRes";

/**
 * Soft deletes (marks as removed) multiple machine records.
 * @route PATCH /api/machines/remove
 * @body { machineIds: string[] }
 */
const removeManyMachineTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { machineIds } = req.body;

    // ✅ Validate input
    if (!Array.isArray(machineIds) || machineIds.length === 0) {
      return badRequestRes(
        res,
        "Invalid or missing 'machineIds'. Expected a non-empty array of IDs."
      );
    }

    // ✅ Fetch existing machines for validation
    const existingMachines = await prisma.machine_list.findMany({
      where: { id: { in: machineIds } },
    });

    if (existingMachines.length === 0) {
      return notFoundRes(
        res,
        "No matching machine records were found for the provided IDs."
      );
    }

    // ✅ Detect missing IDs (some might not exist)
    const foundIds = existingMachines.map((m) => m.id);
    const missingIds = machineIds.filter((id) => !foundIds.includes(id));
    if (missingIds.length > 0) {
      return notFoundRes(
        res,
        `Some machine IDs were not found: ${missingIds.join(", ")}`
      );
    }

    // ✅ Skip already removed records
    const notRemoved = existingMachines.filter((m) => !m.isRemoved);
    if (notRemoved.length === 0) {
      return notImplementedError(
        res,
        "All selected machines are already marked as removed."
      );
    }

    // ✅ Update all records in a single transaction
    const updatedRecords = await prisma.$transaction(
      notRemoved.map((m) =>
        prisma.machine_list.update({
          where: { id: m.id },
          data: { isRemoved: true },
        })
      )
    );

    if (!updatedRecords || updatedRecords.length === 0) {
      return notImplementedError(
        res,
        "Failed to update machine records. Please try again later."
      );
    }

    return successRes(
      res,
      `${updatedRecords.length} machine record(s) marked as removed successfully.`
    );
  } catch (error: unknown) {
    console.error("Error removing machines:", error);

    return internalServerError(
      res,
      (error as Error).message ||
        "An unexpected error occurred while removing machine records."
    );
  }
};

export default removeManyMachineTempCtrl;
