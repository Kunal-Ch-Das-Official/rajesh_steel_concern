import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import { v4 as uuid } from "uuid";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import createdRes from "../../../utils/responses/success-res/createdRes";
import { addNewWorkerOnLedger } from "../../../ledgers/controllers/factory-worker-ledger/addNewWorkerOnLedger";

const addNewLabourCtrl = async (req: Request, res: Response): Promise<void> => {
  const {
    labourName,
    phoneNumber,
    dailyWage,
    isFixedWage,
  }: {
    labourName: string;
    phoneNumber: string;
    dailyWage: string;
    isFixedWage: boolean;
  } = req.body;

  try {
    if (!labourName && !phoneNumber && !dailyWage && !isFixedWage) {
      return badRequestRes(res, "All fields are require to proceed.");
    } else {
      if (phoneNumber.length !== 10)
        return unprocessableRes(
          res,
          "Provided phone number seems invalid. Please check once again before submitting.",
        );

      const labourId = uuid();

      const addNewLabour = await prisma.labour_details.create({
        data: {
          id: labourId,
          labourName: labourName,
          phoneNumber: phoneNumber,
          dailyWage: dailyWage,
          isFixedWage,
        },
      });

      if (!addNewLabour) {
        return notImplementedError(
          res,
          "Unable to add new labour data due to some internal server error.",
        );
      } else {
        //* ----------------- Add labour details on ledger ----------------------

        await addNewWorkerOnLedger({
          id: addNewLabour.id,
          labourName: addNewLabour.labourName,
          phoneNumber: addNewLabour.phoneNumber,
          dailyWage: addNewLabour.dailyWage,
          isFixedWage: addNewLabour.isFixedWage,
        });

        createdRes(res, "New labour added successfully.");
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to add new labour due to some technical server issue.",
    );
  }
};

export default addNewLabourCtrl;
