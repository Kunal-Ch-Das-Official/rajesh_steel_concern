import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const updateLabourDetailsCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { labourId }:{labourId?: string} = req.params;
  const {
    labourName,
    phoneNumber,
    dailyWage,
    isFixedWage,
  }: {
    labourName: string;
    phoneNumber: string;
    dailyWage: string;
    isFixedWage: boolean;
  } = req.body;

  try {
    const fetchPrevData = await prisma.labour_details.findUnique({
      where: { id: labourId },
    });

    if (!fetchPrevData)
      return notFoundRes(
        res,
        "Requested labour details was not found in the record, Please check the details before request."
      );

    const updatedLabourName = !labourName
      ? fetchPrevData.labourName
      : labourName;
    const updatePhoneNumber = !phoneNumber
      ? fetchPrevData.phoneNumber
      : phoneNumber;
    const updatedDailyWages = !dailyWage ? fetchPrevData.dailyWage : dailyWage;
    const updatedFixedWage = isFixedWage === null
      ? fetchPrevData.isFixedWage
      : isFixedWage;

    const updateRequestedLabour = await prisma.labour_details.update({
      where: {
        id: labourId,
      },
      data: {
        labourName: updatedLabourName,
        phoneNumber: updatePhoneNumber,
        dailyWage: updatedDailyWages,
        isFixedWage: updatedFixedWage,
      },
    });

    if (!updateRequestedLabour)
      return notImplementedError(
        res,
        "Unable to update requested labour details due to some internal server error. Please try again later."
      );

    successRes(res, "Labour details has been updated successfully.");
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to update requested labour details due to some internal server error. Please try again later."
    );
  }
};

export default updateLabourDetailsCtrl;
