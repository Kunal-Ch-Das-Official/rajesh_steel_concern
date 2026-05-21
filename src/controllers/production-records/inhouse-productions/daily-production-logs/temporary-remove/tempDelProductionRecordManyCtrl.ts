import { Request, Response } from "express";
import prisma from "../../../../../prisma";
import badRequestRes from "../../../../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../../../utils/responses/success-res/successRes";
import internalServerError from "../../../../../utils/responses/server-error/internalServerError";

const tempDelProductionRecordManyCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { recordIds } = req.body;

  try {
    if (!Array.isArray(recordIds)) {
      return badRequestRes(
        res,
        `The provided type of ids is ${typeof recordIds}. Expecting an array.`,
      );
    } else {
      let deleteResponse;

      const removeProductionRecords = async (requireId: string) => {
        const findRequestedRecord = await prisma.inhouse_production.findUnique({
          where: {
            id: requireId,
          },
        });

        if (!findRequestedRecord) {
          return notFoundRes(
            res,
            "Requested production record is not exist, or something went wrong.",
          );
        } else {
          return await prisma.inhouse_production.update({
            where: {
              id: requireId,
            },
            data: {
              isRemoved: true,
            },
          });
        }
      };

      for (let i = 0; i < recordIds.length; i++) {
        deleteResponse = await removeProductionRecords(recordIds[i]);
      }

      if (!deleteResponse) {
        return notImplementedError(
          res,
          "Something went wrong, please try again later.",
        );
      } else {
        return successRes(res, "Requested item has been removed.");
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later.",
    );
  }
};

export default tempDelProductionRecordManyCtrl;
