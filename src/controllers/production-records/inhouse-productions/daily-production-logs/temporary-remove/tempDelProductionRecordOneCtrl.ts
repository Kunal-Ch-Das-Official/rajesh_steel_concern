import { Request, Response } from "express";
import prisma from "../../../../../prisma";
import notFoundRes from "../../../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../../../utils/responses/success-res/successRes";
import internalServerError from "../../../../../utils/responses/server-error/internalServerError";

const tempDelProductionRecordOneCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { recordId }: { recordId?: string } = req.params;

  try {
    const fetchRequestedRecord = await prisma.inhouse_production.findUnique({
      where: {
        id: recordId,
      },
    });

    if (!fetchRequestedRecord) {
      return notFoundRes(
        res,
        "Requested production record details was not found. Please provide valid credential.",
      );
    } else {
      const updateStatus = await prisma.inhouse_production.update({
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
          "Unable to remove requested production records due to some internal server error.",
        );
      } else {
        return successRes(
          res,
          "Requested production record has been removed from this portal.",
        );
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to remove requested record due to some internal server error",
    );
  }
};

export default tempDelProductionRecordOneCtrl;
