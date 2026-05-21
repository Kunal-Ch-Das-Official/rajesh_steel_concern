import { Request, Response } from "express";
import internalServerError from "../../../../utils/responses/server-error/internalServerError";
import prisma from "../../../../prisma";

const fetchLaboursTasksCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const fetchLabourWorks = await prisma.inhouse_production_labour.findMany({
      include: {
        production: true,
        machine: true,
        labour: true,
      },
    });

    return <any>res.status(200).json(fetchLabourWorks);
  } catch (error: unknown) {
    return internalServerError(res, (error as Error).message);
  }
};

export default fetchLaboursTasksCtrl;
