import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";

const fetchProcessByCosigneeRecordCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { consgineeRecordId }: { consgineeRecordId?: string } = req.params;

  if (!consgineeRecordId) {
    return badRequestRes(res, "Consignee record ID is required.");
  }

  try {
    const requestedProcess = await prisma.production_process.findMany({
      where: {
        consigneeWiseProdId: consgineeRecordId,
      },
      include: {
        achievedQtyRel: true,
        inhouseProductionRel: true,
        vendorProductionRel: true,
        // Updated relation path based on your new schema
        consigneeWiseProductionRecord: {
          select: {
            deliveryDate: true,
            isCompleted: true,
            productionRecordRel: {
              select: {
                isFinished: true,
                purchaseOrderRel: {
                  select: {
                    orderingParty: true,
                    PONumber: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!requestedProcess || requestedProcess.length === 0) {
      return notFoundRes(
        res,
        "No production processes associated with this consignee record were found.",
      );
    }

    return res.status(200).json(requestedProcess) as any;
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong while fetching production processes.",
    );
  }
};

export default fetchProcessByCosigneeRecordCtrl;
