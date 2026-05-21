import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import successRes from "../../utils/responses/success-res/successRes";
import { Decimal } from "@prisma/client/runtime/client";

const updateRawMaterialCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
 const { itemId }: {itemId?: string} = req.params;
  const {
    itemName,
    ratePerKg,
    weightPerPcs,
    inwardCarriageCharges
  }: {
    itemName: string | number;
    ratePerKg: Decimal | number;
    weightPerPcs: Decimal | number;
    inwardCarriageCharges: Decimal | number
  } = req.body;
  try {
    const prevData = await prisma.raw_materials.findUnique({
      where: {
        id: itemId,
      },
    });

    if (!prevData) {
      return notFoundRes(
        res,
        "Requested raw material is not exist. Or something went wrong, try again later."
      );
    }

    const updatedItemName = !itemName ? prevData.itemName : itemName;
    const updatedRate = !ratePerKg ? prevData.ratePerKg : ratePerKg;
    const updatedWeightPerPcs = !weightPerPcs
      ? prevData.weightPerPcs
      : weightPerPcs;
    const updatedInwardCarriageCost = !inwardCarriageCharges ? prevData.inwardCarriageCharge :  inwardCarriageCharges

    const updateData = await prisma.raw_materials.update({
      where: {
        id: itemId,
      },
      data: {
        itemName: String(updatedItemName),
        ratePerKg: new Decimal(updatedRate),
        weightPerPcs: new Decimal(updatedWeightPerPcs),
        inwardCarriageCharge: new Decimal(updatedInwardCarriageCost),
        updatedAt: new Date(),
      },
    });

    if (!updateData) {
      return notImplementedError(
        res,
        "An unexpected error occurred, Please try again later."
      );
    } else {
      return successRes(res, "Requested raw material record has been updated.");
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later."
    );
  }
};

export default updateRawMaterialCtrl;
