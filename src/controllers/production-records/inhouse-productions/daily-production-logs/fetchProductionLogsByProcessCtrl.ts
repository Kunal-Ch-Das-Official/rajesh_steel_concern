import { Request, Response } from "express";
import internalServerError from "../../../../utils/responses/server-error/internalServerError";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";

const fetchProductionLogsByProcessCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { processId }: { processId?: string } = req.params;

  try {
    const isProcessExist = await prisma.production_process.findUnique({
      where: {
        id: processId,
      },
    });

    if (!isProcessExist) {
      return notFoundRes(
        res,
        "Requested process with process id is not exist.",
      );
    } else {
      const fetchDailyProduction = await prisma.inhouse_production.findMany({
        where: {
          processId: isProcessExist.id,
        },
        include: {
          workingLabours: true,
        },
        orderBy: {
          createdAt: "asc",
        },
      });

      return <any>res.status(200).json(fetchDailyProduction);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later or contact to support.",
    );
  }
};

export default fetchProductionLogsByProcessCtrl;
