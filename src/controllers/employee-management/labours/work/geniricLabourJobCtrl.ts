import { Request, Response } from "express";
import badRequestRes from "../../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../../prisma";
import notFoundRes from "../../../../utils/responses/client-error/notFoundRes";
import { v4 as uuid } from "uuid";
import createdRes from "../../../../utils/responses/success-res/createdRes";

const ensureValidDate = (d: Date): Date => {
  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid date");
  }
  return d;
};

const geniricLabourJobCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const {
    labourId,
    taskType,
    workingHour,
    dateOfWork, // This is currently a STRING from the request body
  } = req.body;

  if (!labourId || !taskType || !workingHour || !dateOfWork) {
    return badRequestRes(res, "All fields are required...");
  }

  try {
    // FIX: Convert the string back to a Date object
    const dateObject = new Date(dateOfWork);

    const isValidLabour = await prisma.labour_details.findUnique({
      where: { id: labourId },
    });

    if (!isValidLabour) {
      return notFoundRes(res, "Labour details was not found.");
    }

    const dailyLabourJobEntry = await prisma.inhouse_production_labour.create({
      data: {
        id: uuid(),
        labourId: labourId,
        taskType: taskType,
        workingHour: String(workingHour),
        dateOfWork: ensureValidDate(dateObject), // Now passing a real Date object
      },
    });

    return createdRes(res, "Labour job entry has been successfully created.");
  } catch (error: any) {
    // This catches the "Invalid date" error thrown by ensureValidDate
    return badRequestRes(res, error.message || "Invalid data provided.");
  }
};
export default geniricLabourJobCtrl;
