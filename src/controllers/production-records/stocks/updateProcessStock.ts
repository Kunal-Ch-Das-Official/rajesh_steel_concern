import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const updateProcessStock = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { productionProcessId }: { productionProcessId?: string } = req.params;
  const {
    achievedQty,
    rejectedQty,
  }: { achievedQty: number; rejectedQty: number } = req.body;

  if (!productionProcessId) {
    return notFoundRes(res, "Production process id is required.");
  }

  if (
    typeof achievedQty !== "number" ||
    typeof rejectedQty !== "number" ||
    achievedQty < 0 ||
    rejectedQty < 0
  ) {
    return notImplementedError(res, "Invalid quantity values.");
  }

  try {
    const updateQty = await prisma.achieved_qty_from_process.update({
      where: {
        productionProcessId,
      },
      data: {
        achivedQtyNos: {
          increment: achievedQty,
        },
        rejectionQty: {
          increment: rejectedQty,
        },
        finalQtyNos: {
          increment: Number(achievedQty) - Number(rejectedQty),
        },
      },
    });

    if (!updateQty) {
      return notImplementedError(
        res,
        "Unable to update stock due to internal server error. Try again",
      );
    }

    return successRes(res, "Achieved quantity updated successfully.");
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later.",
    );
  }
};

export default updateProcessStock;
