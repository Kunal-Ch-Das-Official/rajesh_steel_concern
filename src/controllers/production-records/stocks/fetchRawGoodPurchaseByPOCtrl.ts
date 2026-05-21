import { Request, Response } from "express";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";

const fetchRawGoodPurchaseByPOCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { orderId }: { orderId?: string | undefined } = req.params;

  try {
    const fetchRawGoodsPurchase = await prisma.raw_goods_purchase.findMany({
      where: {
        purchaseOrderId: orderId,
      },
      include: {
        rawMaterial: true,
      },
    });

    if (!fetchRawGoodsPurchase) {
      notFoundRes(
        res,
        "Something went wrong, requested production assign stock data was not found.",
      );
    } else {
      return <any>res.status(200).json(fetchRawGoodsPurchase);
    }
  } catch (error) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later or contact to support team.",
    );
  }
};

export default fetchRawGoodPurchaseByPOCtrl;
