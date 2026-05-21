import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import successRes from "../../utils/responses/success-res/successRes";

const updateMachineCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  
    const { machineId }:{machineId?: string} = req.params;
  const { machineName } = req.body;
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
      const updatedMachineName = !machineName
        ? isMachineExist.machineName
        : machineName;

      const updateMachineInformation = await prisma.machine_list.update({
        where: {
          id: machineId,
        },
        data: {
          machineName: updatedMachineName,
        },
      });

      if (!updateMachineInformation) {
        return notImplementedError(
          res,
          "Unable to update requested machine information due to internal server error, Please try again later."
        );
      } else {
        return successRes(
          res,
          "Requested machine information has been updated successfully."
        );
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to update machine information due to some internal server error. Please try again later."
    );
  }
};

export default updateMachineCtrl;
