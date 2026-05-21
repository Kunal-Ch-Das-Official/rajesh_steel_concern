import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const removeOneMachineTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
   const { machineId }:{machineId?: string} = req.params;

  try {
    const isMachineExist = await prisma.machine_list.findUnique({
      where: {
        id: machineId,
      },
    });

    if (!isMachineExist) {
      return notFoundRes(
        res,
        "Requested machine information was not found, please check the credential and try again."
      );
    } else {
      const updateStatus = await prisma.machine_list.update({
        where: {
          id: machineId,
        },
        data: {
          isRemoved: true,
        },
      });

      if (!updateStatus) {
        return notImplementedError(
          res,
          "Unable to remove machine information due to internal server error. Please try again later."
        );
      } else {
        successRes(
          res,
          "Requested machine information has been removed successfully."
        );
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to update requested machine information due to sone internal server error. Please try again later."
    );
  }
};

export default removeOneMachineTempCtrl;
