import { Request, Response } from "express";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";

const getProductCatalogueCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { itemId }: { itemId?: string } = req.params;
  try {
    const whereClause = {
      isRemoved: false,
    };

    /* =======================
       🔹 FETCH SINGLE ITEM
    ======================== */
    if (itemId) {
      const item = await prisma.product_catalogue.findUnique({
        where: {
          id: itemId,
          ...whereClause,
        },
        include: {
          currentStockRef: {
            include: {
              activityHistory: true,
            },
          },
        },
      });

      if (!item) {
        return notFoundRes(
          res,
          "Requested produced item was not found, please try again later.",
        );
      }

      res.status(200).json(item);
      return;
    }

    /* =======================
       🔹 PAGINATED LIST
    ======================== */
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const [listedProducts, total] = await Promise.all([
      prisma.product_catalogue.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.product_catalogue.count({
        where: whereClause,
      }),
    ]);

    res.status(200).json({
      data: listedProducts,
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
        "Something went wrong, please try again later.",
    );
  }
};

export default getProductCatalogueCtrl;
