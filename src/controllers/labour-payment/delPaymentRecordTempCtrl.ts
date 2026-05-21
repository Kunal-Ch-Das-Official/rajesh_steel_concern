import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import successRes from "../../utils/responses/success-res/successRes";

const delPaymentRecordTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
 const { recordId }:{recordId?: string} = req.params;

  try {
    const isRecordExist = await prisma.generate_weekly_payment.findUnique({
      where: {
        id: recordId,
      },
    });

    if (!isRecordExist) {
      return notFoundRes(
        res,
        "Requested record was not found, Please check the credentials and try again later."
      );
    }

    const updateStatus = await prisma.generate_weekly_payment.update({
      where: {
        id: recordId,
      },

      data: {
        isRemoved: true,
      },
    });

    if (!updateStatus) {
      return notImplementedError(
        res,
        "Unable to remove requested payment record due to internal server error please try again later."
      );
    }

    return successRes(
      res,
      "Requested payment record has been removed successfully."
    );
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to remove payment record due to some internal server error, Please try again later."
    );
  }
};

export default delPaymentRecordTempCtrl;
