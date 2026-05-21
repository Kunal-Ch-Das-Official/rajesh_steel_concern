import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const delOthersLPRTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { lprId } = req.query;

  try {
    const lprIdStr = Array.isArray(lprId) ? lprId[0] : lprId;
    if (typeof lprIdStr !== "string") {
      return notFoundRes(res, "Invalid lprId provided.");
    }

    const isExistingLprDetails =
      await prisma.others_tender_quotation.findUnique({
        where: {
          id: lprIdStr,
        },
      });

    if (!isExistingLprDetails) {
      return notFoundRes(
        res,
        "Requested resources with this identifier does not exist."
      );
    } else {
      const changeRemoveStatus = await prisma.others_tender_quotation.update({
        where: {
          id: lprIdStr,
        },
        data: {
          isRemoved: true,
        },
      });

      if (!changeRemoveStatus) {
        return notImplementedError(
          res,
          "Unable to remove this resources due to some technical error, please try again later."
        );
      } else {
        successRes(res, "Requested resources has been successfully removed.");
      }
    }
  } catch (error: unknown) {
    return internalServerError(res, (error as Error).message);
  }
};

export default delOthersLPRTempCtrl;
