import { Decimal } from "@prisma/client/runtime/client";
import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import { v4 as uuid } from "uuid";
import calculateDays from "../../../helper/day-extractor/dayExtractor";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import createdRes from "../../../utils/responses/success-res/createdRes";

const createConsigneeWiseProdRecordCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { productionRecordId }: { productionRecordId?: string } = req.params;

  const {
    consigneeId,
    location,
    quantity,
    quantityType,
    startDate,
    deliveryDate,
    state,
    rate,
  }: {
    consigneeId: string;
    location: string;
    quantity: number;
    quantityType: "SET" | "NOS";
    startDate: Date | string;
    deliveryDate: Date | string;
    state: string;
    rate: Decimal | number;
  } = req.body;
  try {
    const isProductionRecordExist = await prisma.production_record.findUnique({
      where: {
        id: productionRecordId,
      },
    });

    if (!isProductionRecordExist) {
      return notFoundRes(
        res,
        "Requested production record was not found. Please check the credential and try again.",
      );
    } else {
      const createConsigneeWiseProd =
        await prisma.consignee_wise_production.create({
          data: {
            id: uuid(),
            consigneeId: consigneeId,
            location: location,
            quantity: quantity,
            quantityType: quantityType,
            startDate: startDate,
            deliveryDate: deliveryDate,
            deliveryTimeline: calculateDays(
              String(startDate),
              String(deliveryDate),
            ),
            state: state,
            rate: rate,
            productionRecordId: productionRecordId,
          },
        });

      if (!createConsigneeWiseProd) {
        return notImplementedError(
          res,
          "Something went wrong, production was not created.",
        );
      } else {
        const consigneeWiseProdRemainder =
          await prisma.consignee_wise_production_remainder.create({
            data: {
              id: uuid(),
              consigneeWiseProdId: createConsigneeWiseProd.id,
              remainingQtyNos: createConsigneeWiseProd.quantity,
              remainingTimeline: createConsigneeWiseProd.deliveryTimeline,
            },
          });

        if (!consigneeWiseProdRemainder) {
          return notImplementedError(
            res,
            "Something went wrong, consignee wise production remainder not been created.",
          );
        }

        return createdRes(
          res,
          "Consignee wise production record has been created successfully.",
        );
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later or contact to support.",
    );
  }
};

export default createConsigneeWiseProdRecordCtrl;
