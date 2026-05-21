import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";

const fetchProductionRecordByPoCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { orderId }: { orderId?: string } = req.params;

  try {
    const findProductionRecord = await prisma.production_record.findUnique({
      where: {
        purchaseOrderId: orderId,
      },
    });

    if (!findProductionRecord) {
      return notFoundRes(
        res,
        "Requested production record was not found associating this order id",
      );
    } else {
      return <any>res.status(200).json(findProductionRecord);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      error instanceof Error ? error.message : "An unexpected error occurred.",
    );
  }
};

export default fetchProductionRecordByPoCtrl;
