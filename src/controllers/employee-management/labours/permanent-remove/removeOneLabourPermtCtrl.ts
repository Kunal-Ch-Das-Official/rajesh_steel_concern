import { Request, Response } from "express";
import internalServerError from "../../../../utils/responses/server-error/internalServerError";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../../utils/responses/success-res/successRes";

const removeOneLabourPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { labourId }:{labourId?: string} = req.params;

  try {
    const fetchRequestedLabourDetails = await prisma.labour_details.findUnique({
      where: {
        id: labourId,
      },
    });

    if (!fetchRequestedLabourDetails)
      return notFoundRes(
        res,
        "Requested labour data does not exist or something went wrong. Please try again later."
      );

    const removeLabourData =
      fetchRequestedLabourDetails.isRemoved === true
        ? await prisma.labour_details.delete({
            where: {
              id: labourId,
            },
          })
        : null;

    if (!removeLabourData)
      return notImplementedError(
        res,
        "Unable to remove requested labour details due to some technical error. Please try again later."
      );
    successRes(
      res,
      "Requested labour data has been removed permanently from our records."
    );
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to remove requested labour data due to some internal server error, Please try again."
    );
  }
};

export default removeOneLabourPermtCtrl;
