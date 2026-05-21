import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const delOthersLPRPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { lprId } = req.query;

  try {
    // Ensure lprId is a string
    const lprIdStr = Array.isArray(lprId) ? lprId[0] : lprId;
    if (typeof lprIdStr !== "string") {
      return notFoundRes(res, "Invalid lprId provided.");
    }

    const isExistingData = await prisma.others_tender_quotation.findUnique({
      where: {
        id: lprIdStr,
      },
    });

    if (!isExistingData) {
      return notFoundRes(
        res,
        "Requested resources does not exist, please check the credential."
      );
    } else {
      if (isExistingData.isRemoved === false) {
        return badRequestRes(
          res,
          "Requested item not been removed from this portal. Invalid Request"
        );
      }

      const removeResource = await prisma.others_tender_quotation.delete({
        where: {
          id: lprIdStr,
        },
      });

      if (!removeResource) {
        return notImplementedError(
          res,
          "Unable to remove requested resources due to some technical issue, please try again later."
        );
      } else {
        successRes(res, "Requested resources has been removed successfully.");
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to remove requested resources due to some internal server error"
    );
  }
};

export default delOthersLPRPermtCtrl;
