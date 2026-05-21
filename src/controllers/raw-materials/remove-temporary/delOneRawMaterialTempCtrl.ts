import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const delOneRawMaterialTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
const { itemId }: {itemId?: string} = req.params;

  try {
    const isItemExist = await prisma.raw_materials.findUnique({
      where: {
        id: itemId,
      },
    });

    if (!isItemExist) {
      return notFoundRes(
        res,
        "Requested item was not found. Please check the credential and try again."
      );
    }

    const updateStatus = await prisma.raw_materials.update({
      where: {
        id: itemId,
      },
      data: {
        
        isRemoved: true,
      },
    });

    if (!updateStatus) {
      return notImplementedError(
        res,
        "Something went wrong, Unable to remove requested item. Please try again later."
      );
    }

    successRes(res, "Requested item has been removed successfully.");
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later."
    );
  }
};

export default delOneRawMaterialTempCtrl;
