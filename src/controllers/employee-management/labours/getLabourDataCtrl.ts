import { Request, Response } from "express";
import prisma from "../../../prisma";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const getLabourDataCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { labourId }: { labourId?: string } = req.params;

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    /* -------------------------------- SINGLE LABOUR ------------------------------- */
    if (labourId) {
      const labour = await prisma.labour_details.findFirst({
        where: {
          id: labourId,
          isRemoved: false,
        },
        include: {
          productions: {
            include: {
              production: true,
            },
            orderBy: {
              dateOfWork: "asc",
            },
          },
          payment: true,
        },
      });

      if (!labour) {
        return notFoundRes(res, "Requested labour details were not found.");
      }

      res.status(200).json(labour);
      return;
    }

    /* -------------------------------- ALL LABOURS -------------------------------- */
    const whereClause = {
      isRemoved: false,
    };

    const [labourDetails, total] = await Promise.all([
      prisma.labour_details.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.labour_details.count({
        where: whereClause,
      }),
    ]);

    res.status(200).json({
      data: labourDetails,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    internalServerError(
      res,
      error instanceof Error
        ? error.message
        : "Unable to fetch labour details.",
    );
  }
};

export default getLabourDataCtrl;
