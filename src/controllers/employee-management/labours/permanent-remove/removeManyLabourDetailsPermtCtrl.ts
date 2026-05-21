import { Request, Response } from "express";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../../utils/responses/client-error/unprocessableRes";
import notImplementedError from "../../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../../utils/responses/success-res/successRes";
import badRequestRes from "../../../../utils/responses/client-error/badRequestRes";

const removeManyLabourDetailsPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { laboursId } = req.body;

  // Validate input early
  if (!Array.isArray(laboursId) || laboursId.length === 0) {
    return unprocessableRes(
      res,
      "Invalid request. 'laboursId' must be a non-empty array."
    );
  }

  try {
    for (const givenId of laboursId) {
      const findRequestedLabour = await prisma.labour_details.findUnique({
        where: { id: givenId },
      });

      if (!findRequestedLabour) {
        return notFoundRes(res, `Labour details id:${givenId} does not exist.`);
      }

      if (findRequestedLabour.isRemoved === true) {
        await prisma.labour_details.delete({
          where: { id: findRequestedLabour.id },
        });
      } else {
        return badRequestRes(
          res,
          `Request is invalid. Labour id:${givenId} is not marked as removed yet.`
        );
      }
    }

    // If all deletions succeeded
    return successRes(
      res,
      "Requested labour details have been successfully removed."
    );
  } catch (error) {
    console.error("Error deleting labour details:", error);
    return notImplementedError(
      res,
      "Something went wrong. Unable to remove labour details, please try again later."
    );
  }
};

export default removeManyLabourDetailsPermtCtrl;
