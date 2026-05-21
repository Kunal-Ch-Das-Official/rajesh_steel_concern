import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const fetchVendorProductionCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { vendorProductionId }: { vendorProductionId?: string | null } =
    req.params;

  try {
    if (vendorProductionId) {
      const fetchRequestedRecord = await prisma.vendor_production.findUnique({
        where: {
          id: vendorProductionId,
        },
        include: {
          vendorRef: true,
          receipts: true,
          sent: true,
          productionProcessRel:{
            select:{id: true, plannedQuantity: true}
          }
        },
      });

      if (!fetchRequestedRecord) {
        return notFoundRes(
          res,
          "Requested vendor production process was not found. Please try again or contact to support.",
        );
      } else {
        return <any>res.status(200).json(fetchRequestedRecord);
      }
    } else {
      const fetchAllRecord = await prisma.vendor_production.findMany({
        orderBy: {
          createdAt: "desc",
        },
      });

      return <any>res.status(200).json(fetchAllRecord);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again or contact to support.",
    );
  }
};

export default fetchVendorProductionCtrl;
