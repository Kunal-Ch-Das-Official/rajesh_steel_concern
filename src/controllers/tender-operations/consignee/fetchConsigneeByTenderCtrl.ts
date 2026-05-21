import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const fetchConsigneeByTenderCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
 
  const { tenderId }: {tenderId?: string} = req.params;
  try {
    const fetchAllConsignee = await prisma.consignee_details.findMany({
      where: {
        tenderId: tenderId,
      },
    });

    if (fetchAllConsignee.length === 0) {
      return notFoundRes(
        res,
        "No consignee details exist. Please check the credential and try again."
      );
    } else {
      res.status(200).json(fetchAllConsignee);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong | Internal server error | Please try again later."
    );
  }
};

export default fetchConsigneeByTenderCtrl;
