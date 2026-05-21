import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const fetchProductionRecordRemainderCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { consigneeWiseProdId }: { consigneeWiseProdId?: string } = req.params;

  try {
    if (!consigneeWiseProdId) {
      return badRequestRes(res, "Consignee wise production id is required to proceed.");
    }

    const fetchProductionRecordRemainder =
      await prisma.consignee_wise_production_remainder.findUnique({
        where: {
          consigneeWiseProdId: consigneeWiseProdId,
        },
      });

    if (!fetchProductionRecordRemainder) {
      return notFoundRes(
        res,
        "Production record remainder was not found. Please check the credential and try again.",
      );
    } else {
      return <any>res.status(200).json(fetchProductionRecordRemainder);
    }
  } catch (error: unknown) {
    return internalServerError(res, (error as Error).message);
  }
};

export default fetchProductionRecordRemainderCtrl;
