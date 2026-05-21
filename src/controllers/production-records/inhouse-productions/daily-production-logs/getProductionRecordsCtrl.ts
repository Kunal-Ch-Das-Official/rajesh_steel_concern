import { Request, Response } from "express";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../../../utils/responses/server-error/internalServerError";

const getProductionRecordsCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { recordId }: { recordId?: string } = req.params;
  try {
    if (recordId) {
      // Fetch a specific record with all related data
      const fetchRequestedRecord = await prisma.inhouse_production.findUnique({
        where: {
          id: recordId,
          isRemoved: false, // assuming this field exists
        },
        include: {
          workingLabours: {
            include: {
              machine: true,
              labour: true, // includes labour_details data
            },
          },
        },
      });

      return <any>res.status(200).json(fetchRequestedRecord);
    }

    // Fetch all records if no ID is provided
    const fetchAllRecords = await prisma.inhouse_production.findMany({
      where: {
        isRemoved: false, // assuming this field exists
      },
      include: {
        workingLabours: {
          include: {
            labour: true,
            machine: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return <any>res.status(200).json(fetchAllRecords);
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later.",
    );
  }
};

export default getProductionRecordsCtrl;
