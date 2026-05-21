import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const delOneRawMaterialPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
const { itemId }: {itemId?: string} = req.params;

  try {
    const isItemExist = await prisma.raw_materials.findUnique({
      where: {
        id: itemId,
        isRemoved: true
      },
    });

    if (!isItemExist) {
      return notFoundRes(
        res,
        "Requested item item was not found. Please check the credentials and try again."
      );
    }

    const removeItem = await prisma.raw_materials.delete({
      where: {
        id: itemId,
      },
    });

    if (!removeItem) {
      return notImplementedError(
        res,
        "An unexpected error occurred, Please try again."
      );
    } else {
      successRes(
        res,
        "Requested raw material record has been removed successfully."
      );
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later."
    );
  }
};

export default delOneRawMaterialPermtCtrl;
