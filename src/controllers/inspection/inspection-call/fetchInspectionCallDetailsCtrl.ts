import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const fetchInspectionCallDetailsCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { purchaseId, callId }: { purchaseId?: string; callId?: string } =
    req.query;

  try {
    if (purchaseId) {
      const fetchByPo = await prisma.inspection_call.findMany({
        where: {
          purchaseOrderId: purchaseId,
        },
        include: {
          inspectionProcess: {
            include: {
              inspectionDocuments: true,
            },
          },
          purchaseOrderRel: true,
        },
      });

      if (!fetchByPo) {
        return notFoundRes(
          res,
          "Inspection call not available associated with this purchase order.",
        );
      } else {
        return <any>res.status(200).json(fetchByPo);
      }
    } else if (callId) {
      const fetchByid = await prisma.inspection_call.findUnique({
        where: {
          id: callId,
        },
        include: {
          inspectionProcess: {
            include: {
              inspectionDocuments: true,
            },
          },
          purchaseOrderRel: {
            select: {
              PODate: true,
              PONumber: true,
              currentStatus: true,
              // deliveryDate: true,
              inspectionAgency: true,
              // orderQuantity: true,
              orderingParty: true,
            },
          },
        },
      });

      if (!fetchByid) {
        return notFoundRes(
          res,
          "Inspection call not available associated with this identifier",
        );
      } else {
        return <any>res.status(200).json(fetchByid);
      }
    } else {
      const fetchAll = await prisma.inspection_call.findMany({
        include: {
          inspectionProcess: {
            include: {
              inspectionDocuments: true,
            },
          },
          purchaseOrderRel: {
            select: {
              PODate: true,
              PONumber: true,
              currentStatus: true,
              // deliveryDate: true,
              inspectionAgency: true,
              // orderQuantity: true,
              orderingParty: true,
            },
          },
        },
      });

      return <any>res.status(200).json(fetchAll);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again or contact to support.",
    );
  }
};

export default fetchInspectionCallDetailsCtrl;
