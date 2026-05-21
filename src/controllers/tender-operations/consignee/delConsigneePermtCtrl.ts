import { Request, Response } from "express";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";

const delConsigneePermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { consigneeId } = req.query;

  try {
    const consigneeIdStr = Array.isArray(consigneeId)
      ? consigneeId[0]
      : consigneeId;
    if (typeof consigneeIdStr !== "string") {
      return notFoundRes(res, "Invalid lprId provided.");
    }

    const findRequestedConsigneeDetails =
      await prisma.consignee_details.findUnique({
        where: {
          id: consigneeIdStr,
        },
      });

    if (findRequestedConsigneeDetails?.isRemoved === false)
      return unprocessableRes(
        res,
        "Requested item not been removed from the portal. Can't remove parmanently"
      );

    const removePermanently = await prisma.consignee_details.delete({
      where: {
        id: consigneeIdStr,
      },
    });

    if (!removePermanently) {
      return notImplementedError(
        res,
        "Unable to remove requested resources due to some technical error. Please try again later."
      );
    } else {
      return successRes(
        res,
        "Requested consignee document has been successfully removed."
      );
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to remove requested resources due to internal server error. Please try again later."
    );
  }
};

export default delConsigneePermtCtrl;
