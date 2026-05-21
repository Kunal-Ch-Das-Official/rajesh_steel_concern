import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
const fetchConsigneeWiseProductionCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { consigneeId }: { consigneeId?: string } = req.params;

  try {
    const fetchProdRecord = await prisma.consignee_wise_production.findUnique({
      where: {
        consigneeId: consigneeId,
      },
      include: {
        consigneeRel: true,
      },
    });

    if (!fetchProdRecord) {
      return notFoundRes(
        res,
        "Something went wrong, consignee wise production was not found.",
      );
    } else {
      return <any>res.status(200).json(fetchProdRecord);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later.",
    );
  }
};

export default fetchConsigneeWiseProductionCtrl;
