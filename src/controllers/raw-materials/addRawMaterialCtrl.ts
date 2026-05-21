import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import { v4 as uuid } from "uuid";
import prisma from "../../prisma";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import createdRes from "../../utils/responses/success-res/createdRes";
import { addNewRawMateialsLedger } from "../../ledgers/controllers/raw-material-ledger/addNewRawMateialsLedger";
import { Decimal } from "@prisma/client/runtime/client";
import isMaterialAlreadyExistHelper from "../../ledgers/controllers/raw-material-ledger/isMaterialAlreadyExistHelper";

const addRawMaterialCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const {
    itemName,
    ratePerKg,
    weightPerPcs,
    inwardCarriageCost,
  }: {
    itemName: string | number;
    ratePerKg: Decimal | number;
    weightPerPcs: Decimal | number;
    inwardCarriageCost: Decimal | number;
  } = req.body;

  try {
    if (
      !itemName ||
      !ratePerKg ||
      !weightPerPcs ||
      inwardCarriageCost === null ||
      inwardCarriageCost === undefined
    ) {
      return badRequestRes(
        res,
        "all fields are require to proceed. Please provide all fields to proceed.",
      );
    } else {
      const entryId = uuid();

      const addRecord = await prisma.raw_materials.create({
        data: {
          id: entryId,
          itemName: String(itemName),
          ratePerKg: new Decimal(ratePerKg),
          weightPerPcs: new Decimal(weightPerPcs),
          inwardCarriageCharge: new Decimal(inwardCarriageCost),
        },
      });

      if (!addRecord) {
        return notImplementedError(
          res,
          "Unable to create new records due to some unexpected error. Please try again later.",
        );
      } else {
        // Create Raw Material Stock
        const createRawMaterialStock = await prisma.raw_material_stock.create({
          data: {
            id: uuid(),
            rawMaterialId: addRecord.id,
          },
        });

        if (!createRawMaterialStock) {
          return notImplementedError(
            res,
            "Unable to create raw material stock record, Please try again, or contact to support.",
          );
        } else {
          const isRecordExist = await isMaterialAlreadyExistHelper(
            addRecord.id,
          );

          if (isRecordExist === false) {
            //! Item ledger of raw material
            await addNewRawMateialsLedger({
              id: addRecord.id,
              itemName: addRecord.itemName,
              ratePerKg: addRecord.ratePerKg,
              weightPerPcs: addRecord.weightPerPcs,
              inwardCharge: addRecord.inwardCarriageCharge,
            });
          }

          return createdRes(
            res,
            "New raw material has been added successfully.",
          );
        }
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later.",
    );
  }
};

export default addRawMaterialCtrl;
