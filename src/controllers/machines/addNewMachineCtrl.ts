import { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import prisma from "../../prisma";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import createdRes from "../../utils/responses/success-res/createdRes";
import { addMachineOnLedger } from "../../ledgers/controllers/machine-ledger/addMachineOnLedger";

const addNewMachineCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { machineName } = req.body;
  try {
    if (!machineName) {
      return badRequestRes(res, "Machine name is require to proceed.");
    }

    const getPrevMachineName = await prisma.machine_list.findFirst({
      where: {
        machineName: machineName,
      },
    });

    if (getPrevMachineName) {
      return badRequestRes(
        res,
        "Provided machine name is already exist. You can't perform this task.",
      );
    } else {
      const entryId = uuid();

      const addNewMachine = await prisma.machine_list.create({
        data: {
          id: entryId,
          machineName: machineName,
        },
      });

      if (!addNewMachine) {
        return notImplementedError(
          res,
          "Unable to add new machine due to some internal server error. Please try again later.",
        );
      } else {
        //* ---------------- ADD MACHINE TO LEDGER ---------------- /
        await addMachineOnLedger({
          id: addNewMachine.id,
          machineName: addNewMachine.machineName,
        });
        createdRes(res, "New machine details has been added successfully.");
      }
    }
  } catch (error: unknown) {
    internalServerError(
      res,
      (error as Error).message ||
        "Unable to add new machine due to some internal server error.",
    );
  }
};

export default addNewMachineCtrl;
