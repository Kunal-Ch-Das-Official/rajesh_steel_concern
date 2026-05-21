import { Request, Response } from "express";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";


const fetchPurchaseRecordsCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { purchaseRecordId }: {purchaseRecordId?: string} = req.params;

  try {
    if (purchaseRecordId) {
      const isRecordExist = await prisma.raw_goods_purchase.findUnique({
        where: {
          id: purchaseRecordId,
          isRemoved: false,
        },
        include: {
          rawMaterial: true
        }
      });
      if (!isRecordExist) {
        return notFoundRes(res, "Requested purchase record was not found.");
      }

      return <any>res.status(200).json(isRecordExist);
    } else {
      const fetchAllRecords = await prisma.raw_goods_purchase.findMany({});

      const returnData = fetchAllRecords.filter(
        (records) => records.isRemoved === false
      );

      return <any>res.status(200).json(returnData);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later."
    );
  }
};

export default fetchPurchaseRecordsCtrl;
