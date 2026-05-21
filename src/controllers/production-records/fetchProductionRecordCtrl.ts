import { Request, Response } from "express";
import prisma from "../../prisma";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";

const fetchProductionRecordCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { recordId }: { recordId?: string } = req.params;

  try {
    // 1️⃣ Handle Single Record Fetch
    if (recordId) {
      const record = await prisma.production_record.findUnique({
        where: {
          id: recordId,
          isRemoved: false,
        },
        include: {
          productCatalogueRef: true,

          purchaseOrderRel: {
            include: {
              tenderRelation: {
                include: {
                  costings: {
                    include: {
                      rawCostingData: {
                        include: {
                          rawMaterials: true,
                        },
                      },
                    },
                  },
                },
              },
              rawMaterialPurchase: {
                include: {
                  rawMaterial: true,
                },
              },
            },
          },
          consigneeWiseProductionRecord: {
            include: {
              processes: true,
              consigneeRel: true,
              remainderQtyRel: true,
              processAssignStock: {
                include: {
                  rawMaterial: true,
                  consumptions: {
                    include: {
                      productionProcessRel: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!record) {
        return notFoundRes(res, "Requested production record was not found.");
      }

      res.status(200).json({ data: record });
      return;
    }

    // 2️⃣ Handle Paginated List Fetch
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      prisma.production_record.findMany({
        where: { isRemoved: false },
        include: {
          productCatalogueRef: {
            select: {
              id: true,
              itemName: true,
              itemMeasurement: true,
            },
          },
          purchaseOrderRel: {
            select: {
              id: true,
              PONumber: true, // Assuming this exists
              orderingParty: true,
              currentStatus: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.production_record.count({
        where: { isRemoved: false },
      }),
    ]);

    res.status(200).json({
      data: records,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: skip + limit < total,
      },
    });
  } catch (error) {
    console.error(`[FETCH_PRODUCTION_ERROR]: ${recordId || "LIST"}`, error);
    return internalServerError(
      res,
      error instanceof Error
        ? error.message
        : "Failed to retrieve production records.",
    );
  }
};

export default fetchProductionRecordCtrl;
