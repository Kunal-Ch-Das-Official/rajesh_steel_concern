import { Request, Response } from "express";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";

const fetchRawGoodsPurchaseByProductionCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { productionRecordId }: { productionRecordId?: string | undefined } =
    req.params;

  try {
    const findProductionRecord = await prisma.production_record.findUnique({
      where: {
        id: productionRecordId,
      },
      include: {
        purchaseOrderRel: true,
      },
    });

    if (!findProductionRecord) {
      return notFoundRes(
        res,
        "Production record was not found. Please check the credential and try again.",
      );
    }

    const getRawMaterialPurchaseRecord =
      await prisma.raw_goods_purchase.findMany({
        where: {
          purchaseOrderId: findProductionRecord.purchaseOrderRel.id,
        },
      });

    if (getRawMaterialPurchaseRecord.length === 0) {
      return notFoundRes(
        res,
        "Raw material purchase record was not found. Please check the credential and try again.",
      );
    } else {
      return <any>res.status(200).json(getRawMaterialPurchaseRecord);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again or contact to support team.",
    );
  }
};

export default fetchRawGoodsPurchaseByProductionCtrl;
