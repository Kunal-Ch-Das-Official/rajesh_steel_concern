import { Request, Response } from "express";
import prisma from "../../../prisma";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";

const fetchProcessAssignStockCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const {
    consigneeWiseProductionId,
  }: { consigneeWiseProductionId?: string | undefined } = req.params;

  try {

    const fetchRecordAssignStock = await prisma.process_assign_stock.findMany({
      where: {
        consigneeWiseProductionId: consigneeWiseProductionId,
      },
      include: {
        rawMaterial: true
      },
    });

    if (!fetchRecordAssignStock) {
      notFoundRes(
        res,
        "Something went wrong, requested production assign stock data was not found.",
      );
    } else {
      return <any>res.status(200).json(fetchRecordAssignStock);
    }
  } catch (error) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later or contact to support team.",
    );
  }
};

export default fetchProcessAssignStockCtrl;
