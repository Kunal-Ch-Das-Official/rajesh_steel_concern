import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const updateConsigneeCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { consigneeId } = req.query;
  const {
    location,
    state,
    quantity,
    rate,
  }: {
    location?: string;
    state?: string;
    quantity?: string;
    rate?: string;
  } = req.body;

  try {
    // Ensure consigneeId is a string
    const consigneeIdStr = Array.isArray(consigneeId)
      ? consigneeId[0]
      : consigneeId;
    if (typeof consigneeIdStr !== "string") {
      return notFoundRes(res, "Invalid lprId provided.");
    }

    const fetchConsigneeDetails = await prisma.consignee_details.findUnique({
      where: {
        id: consigneeIdStr,
      },
    });

    if (!fetchConsigneeDetails) {
      return notFoundRes(
        res,
        "Requested consignee information with the given id does not exist."
      );
    } else {
      const newLocation = !location ? fetchConsigneeDetails.location : location;
      const newState = !state ? fetchConsigneeDetails.state : state;
      const newQuantity = !quantity ? fetchConsigneeDetails.quantity : quantity;
      const newRate = !rate ? fetchConsigneeDetails.rate : rate;

      const updateConsigneeDetails = await prisma.consignee_details.update({
        where: {
          id: consigneeIdStr,
        },
        data: {
          location: newLocation,
          state: newState,
          quantity: newQuantity,
          rate: newRate,
          updatedAt: new Date(),
        },
      });

      if (!updateConsigneeDetails) {
        return notImplementedError(
          res,
          "Unable to update provided details due to some technical error. Please try again later."
        );
      } else {
        return successRes(
          res,
          "Requested resources has been successfully updated."
        );
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later."
    );
  }
};

export default updateConsigneeCtrl;
