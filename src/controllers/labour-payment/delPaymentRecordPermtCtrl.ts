import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../utils/responses/client-error/unprocessableRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import successRes from "../../utils/responses/success-res/successRes";
import cloudDestroyer from "../../helper/asset-handler/cloudDestroyer";
import { CloudUploadResult } from "../../types/prisma-extend/TypePrismaExtend";

const delPaymentRecordPermtCtrl = async (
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
        "Requested payment record was not found. Please check the credential and try again."
      );
    } else {
      if (isRecordExist.isRemoved !== true) {
        return unprocessableRes(
          res,
          "The requested record is not been removed from portal, Can't remove permanently."
        );
      } else {
        const { publicId } = isRecordExist.paymentVoucher as CloudUploadResult;

        await cloudDestroyer(publicId).catch((error) => {
          console.log(`Unable to remove cloud asset due to ${error.message}`);
        });

        const removePermanently = await prisma.generate_weekly_payment.delete({
          where: {
            id: recordId,
          },
        });

        if (!removePermanently) {
          return notImplementedError(
            res,
            "Something went wrong, Please try again later."
          );
        } else {
          return successRes(
            res,
            "Requested payment record has been removed permanently."
          );
        }
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to remove requested record permanently due to some internal server error, Please try again later."
    );
  }
};

export default delPaymentRecordPermtCtrl;
