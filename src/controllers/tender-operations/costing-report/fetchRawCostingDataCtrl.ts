import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const fetchRawCostingDataCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {

const { costingDocId }: {costingDocId?: string} = req.params;
  try {
    if (costingDocId) {
      const fetchSelectedCosting =
        await prisma.tender_costing_raw_data.findMany({
          where: {
            costingSheetId: costingDocId,
          },
          include:{
            rawMaterials:true
          }
        });

      if (!fetchSelectedCosting) {
        return notFoundRes(
          res,
          "Tender costing data was not found. Please check the credential and try again."
        );
      } else {
        return <any>res.status(200).json(fetchSelectedCosting);
      }
    } else {
      const fetchCostingData = await prisma.tender_costing_raw_data.findMany(
        {}
      );

      return <any>res.status(200).json(fetchCostingData);
    }
  } catch (error: unknown) {
    internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Internal server error, Try again later."
    );
  }
};

export default fetchRawCostingDataCtrl;
