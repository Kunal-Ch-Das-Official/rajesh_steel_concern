import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const getConsigneeDataCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
 const { consigneeId }: {consigneeId?: string} = req.params;
  try {
    if (consigneeId) {
      const fetchConsigneeDetails = await prisma.consignee_details.findUnique({
        where: {
          id: consigneeId,
        },
      });

      if (!fetchConsigneeDetails) {
        return notFoundRes(
          res,
          "Requested consignee details was not found or something went wrong. Please try again later."
        );
      } else {
        return <any>res.status(200).json(fetchConsigneeDetails);
      }
    } else {
      const fetchAllConsigneeDetails =
        await prisma.consignee_details.findMany();

      return <any>res.status(200).json(fetchAllConsigneeDetails);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later."
    );
  }
};

export default getConsigneeDataCtrl;
