import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";

const getMachineInfoCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {

    
    const getAllMachineInfo = await prisma.machine_list.findMany({
      where: {
        isRemoved: false
      }
    });

    return <any>res.status(200).json(getAllMachineInfo);
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later."
    );
  }
};

export default getMachineInfoCtrl;
