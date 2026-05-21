import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import successRes from "../../../utils/responses/success-res/successRes";

const updateProcessStatusCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { processId }: { processId?: string } = req.params;

  try {
    // 1. Fetch only necessary fields to check current status
    const currentProcess = await prisma.production_process.findUnique({
      where: { id: processId },
      select: {
        id: true,
        isFinished: true,
        status: true,
      },
    });

    // 2. Handle non-existent process
    if (!currentProcess) {
      return notFoundRes(res, "Requested process does not exist.");
    }

    // 3. IDEMPOTENCY CHECK: If already finished, do not run the update query
    if (currentProcess.isFinished || currentProcess.status === "COMPLETED") {
      return successRes(
        res,
        "Process is already marked as completed. No changes made.",
      );
    }

    // 4. Perform update only if status needs changing
    const updateProcessStatus = await prisma.production_process.update({
      where: { id: processId },
      data: {
        isFinished: true,
        status: "COMPLETED",
      },
    });

    return successRes(res, "Process status has been updated successfully.");
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again or contact to support.",
    );
  }
};

export default updateProcessStatusCtrl;
