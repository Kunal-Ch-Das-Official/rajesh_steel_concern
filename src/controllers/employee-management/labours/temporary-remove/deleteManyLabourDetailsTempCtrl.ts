import { Request, Response } from "express";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../../utils/responses/client-error/unprocessableRes";
import notImplementedError from "../../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../../utils/responses/success-res/successRes";
import badRequestRes from "../../../../utils/responses/client-error/badRequestRes";

const deleteManyLabourDetailsTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { laboursId } = req.body;

  // Validate request body early
  if (!Array.isArray(laboursId) || laboursId.length === 0) {
    return unprocessableRes(
      res,
      "Invalid request. 'laboursId' must be a non-empty array."
    );
  }

  try {
    for (const givenId of laboursId) {
      const findRequestedLabourData = await prisma.labour_details.findUnique({
        where: { id: givenId },
      });

      if (!findRequestedLabourData) {
        return notFoundRes(
          res,
          `Labour details associated with id:${givenId} do not exist.`
        );
      }

      if (findRequestedLabourData.isRemoved === true) {
        return badRequestRes(
          res,
          `Labour details associated with id:${givenId} have already been removed from this portal.`
        );
      }

      await prisma.labour_details.update({
        where: { id: findRequestedLabourData.id },
        data: { isRemoved: true },
      });
    }

    // ✅ Only one response after all updates succeed
    return successRes(
      res,
      "Requested labour details have been successfully marked as removed from this portal."
    );
  } catch (error) {
    console.error("Error while removing labour details:", error);
    return notImplementedError(
      res,
      "Something went wrong. Unable to remove labour data due to an internal server issue. Please try again later."
    );
  }
};

export default deleteManyLabourDetailsTempCtrl;
