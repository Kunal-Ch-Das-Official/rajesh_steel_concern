import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const fetchAllCostingsCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {

const { costingId }: {costingId?: string} = req.params;
  try {
    // 🔹 Pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const whereClause = {
      isRemoved: false,
    };

    // 🔹 Single costing fetch
    if (costingId) {
      const costing = await prisma.tender_costing.findFirst({
        where: {
          id: costingId,
          ...whereClause,
        },
      });

      if (!costing) {
        return notFoundRes(
          res,
          "Requested costing report was not found or does not exist."
        );
      }

      return <any>res.status(200).json(costing);
    }

    // 🔹 Paginated list fetch
    const [costings, total] = await Promise.all([
      prisma.tender_costing.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.tender_costing.count({
        where: whereClause,
      }),
    ]);

    return <any>res.status(200).json({
      data: costings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later."
    );
  }
};

export default fetchAllCostingsCtrl;
