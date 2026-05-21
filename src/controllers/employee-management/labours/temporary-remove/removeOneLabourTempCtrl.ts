import { Request, Response } from "express";
import internalServerError from "../../../../utils/responses/server-error/internalServerError";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../../utils/responses/success-res/successRes";
import badRequestRes from "../../../../utils/responses/client-error/badRequestRes";

const removeOneLabourTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
 const { labourId }:{labourId?: string} = req.params;

  try {
    const isLabourExist = await prisma.labour_details.findUnique({
      where: {
        id: labourId,
      },
    });

    if (!isLabourExist)
      return notFoundRes(
        res,
        "Requested labour does not exist. Please check the details before removing it."
      );
if(isLabourExist.isRemoved === true) return badRequestRes(res, `Labour details associated with id:${labourId} already been removed from this portal.`) 
    const removeTemporary = await prisma.labour_details.update({
      where: {
        id: labourId,
      },
      data: {
        isRemoved: true,
      },
    });

    if (!removeTemporary) {
      return notImplementedError(
        res,
        "Unable to remove requested labour due to some technical issue. Please try again later."
      );
    } else {
      return successRes(
        res,
        "Requested labour details has been removed successfully."
      );
    }
  } catch (error: unknown) {
    internalServerError(
      res,
      (error as Error).message ||
        "Unable to remove the requested labour details due to some technical server error."
    );
  }
};

export default removeOneLabourTempCtrl;
