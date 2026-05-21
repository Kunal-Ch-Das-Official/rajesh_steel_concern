import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";

const fetchAllUnfinishedProcessCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const whereClause = {
      isFinished: false,
      isRemoved: false,
      // Using status 'IN_PROGRESS' is often more reliable than null checks,
      // but keeping your logic consistent:
      completedAt: null,
    };

    const [processes, total] = await Promise.all([
      prisma.production_process.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          inhouseProductionRel: true,
          vendorProductionRel: true,
          // Updated Bridge: process -> consignee record -> main record
          consigneeWiseProductionRecord: {
            select: {
              location: true,
              deliveryDate: true,
              productionRecordRel: {
                select: {
                  purchaseOrderRel: {
                    select: {
                      orderingParty: true,
                      PONumber: true,
                    },
                  },
                  productCatalogueRef: {
                    select: {
                      itemName: true,
                      itemPhoto: true,
                      itemMeasurement: true,
                      itemWeight: true,
                    },
                  },
                },
              },
            },
          },
        },
      }),

      prisma.production_process.count({
        where: whereClause,
      }),
    ]);

    res.status(200).json({
      data: processes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    console.error("FetchAllUnfinishedProcess Error:", error);
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later. Or contact support.",
    );
  }
};

export default fetchAllUnfinishedProcessCtrl;
