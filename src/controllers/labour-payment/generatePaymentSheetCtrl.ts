import { Request, Response } from "express";
import prisma from "../../prisma";

import internalServerError from "../../utils/responses/server-error/internalServerError";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";

import { amountToINRWords } from "../../helper/inr-to-word-converter/amountToINRWords";

import generateWeeklyPaymentVoucher, {
  TypeCreationProps,
} from "../../pdf/generateWeeklyPaymentVoucher";

import cloudUploader from "../../helper/asset-handler/cloudUploader";

import { v4 as uuid } from "uuid";
import { CloudUploadResult } from "../../types/prisma-extend/TypePrismaExtend";

const FOOD_ALLOWANCE = 75;

function parseISODateStrict(s: string): Date {
  const d = new Date(s);
  if (isNaN(d.getTime())) throw new Error("Invalid date");
  return d;
}

const generatePaymentSheetCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { labourId }: { labourId?: string } = req.params;

  const fromDateQ = req.query.fromDate as string | undefined;
  const toDateQ = req.query.toDate as string | undefined;

  try {
    /** ---------------- VALIDATION ---------------- */

    if (!labourId) {
      return badRequestRes(res, "labourId parameter is required.");
    }

    if (!fromDateQ || !toDateQ) {
      return badRequestRes(
        res,
        "fromDate and toDate query parameters are required.",
      );
    }

    let startDate: Date;
    let endDate: Date;

    try {
      startDate = parseISODateStrict(fromDateQ);
      endDate = parseISODateStrict(toDateQ);
    } catch {
      return badRequestRes(
        res,
        "fromDate and toDate must be valid ISO date strings.",
      );
    }

    if (startDate.getTime() > endDate.getTime()) {
      return badRequestRes(
        res,
        "fromDate must be earlier than or equal to toDate.",
      );
    }

    /** ---------------- FETCH LABOUR ---------------- */

    const labour = await prisma.labour_details.findUnique({
      where: { id: labourId, isRemoved: false },
    });

    if (!labour) {
      return notFoundRes(res, "Requested labour details was not found.");
    }

    const dailyWageNum = Number(labour.dailyWage ?? 0);

    if (!Number.isFinite(dailyWageNum) || dailyWageNum <= 0) {
      return badRequestRes(
        res,
        "Labour does not have a valid dailyWage configured.",
      );
    }

    /** ---------------- FETCH WORK RECORDS ---------------- */

    const records = await prisma.inhouse_production_labour.findMany({
      where: {
        labourId: labour.id,
        isAbsent: false,
        dateOfWork: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { dateOfWork: "asc" },
    });

    if (!records.length) {
      return notFoundRes(
        res,
        "No work records found for this labour in the provided date range.",
      );
    }

    /** ---------------- HOURLY RATE ---------------- */

    const hourlyRate = dailyWageNum / 8;

    /** ---------------- GROUP RECORDS BY DATE ---------------- */

    const groupedRecords: Record<string, number> = {};

    records.forEach((rec) => {
      const dateKey = new Date(rec.dateOfWork).toLocaleDateString("en-CA");
      const hours = Number(rec.workingHour ?? 0);

      if (!groupedRecords[dateKey]) {
        groupedRecords[dateKey] = 0;
      }

      groupedRecords[dateKey] += hours;
    });

    /** ---------------- DAILY CALCULATIONS ---------------- */

    const tableData = Object.entries(groupedRecords).map(([date, hours]) => {
      const totalWorkingHourDay = Number(hours);

      const netWorkingHour =
        totalWorkingHourDay > 8.5
          ? totalWorkingHourDay - 1
          : totalWorkingHourDay;

      const overtimeHours =
        totalWorkingHourDay > 9 ? totalWorkingHourDay - 9 : 0;

      const wage = hourlyRate * netWorkingHour;

      const workDateObj = new Date(date);

      const workingDay = workDateObj.toLocaleDateString("en-IN", {
        weekday: "short",
      });

      return {
        workDate: date,
        workingDay,
        dailyWorkingHours:
          netWorkingHour > 8 ? netWorkingHour - overtimeHours : netWorkingHour,
        overtimeHours: Number(overtimeHours.toFixed(2)),
        dailyWage: Number(wage.toFixed(2)),
        foodAllowence: netWorkingHour >= 8 ? FOOD_ALLOWANCE : 0,
      };
    });

    /** ---------------- TOTAL CALCULATIONS ---------------- */

    const totalWorkedDays = Object.keys(groupedRecords).length;

    const soapCost = totalWorkedDays > 2 ? 10 : 0;

    const totalWorkingHours = Object.values(groupedRecords).reduce(
      (acc, curr) => {
        const netWorkingHour = curr > 8.5 ? curr - 1 : curr;
        return acc + netWorkingHour;
      },
      0,
    );

    const totalWage = tableData.reduce((acc, curr) => acc + curr.dailyWage, 0);

    const totalFoodAllowance = tableData.reduce(
      (acc, curr) => acc + curr.foodAllowence,
      0,
    );

    const totalAmount = totalWage + totalFoodAllowance + soapCost;

    const totalAmountInWords = amountToINRWords(totalAmount);

    /** ---------------- SERIAL GENERATION ---------------- */

    const serialCount = await prisma.generate_weekly_payment.count();

    const voucherNo = `${serialCount + 1}/${new Date().getFullYear()}`;

    /** ---------------- META OPTIONS ---------------- */

    const options = {
      logoUrl:
        "https://res.cloudinary.com/dtlwabk09/image/upload/v1762945482/rajesh-steel-concern-logo_d67ar2.png",
      authorizedSignUrl:
        "https://res.cloudinary.com/dtlwabk09/image/upload/v1762947667/auth-sign_rxmqle.png",
      companyName: "Rajesh Steel Concern",
    };

    /** ---------------- VOUCHER DATA ---------------- */

    const voucherCreationData: TypeCreationProps = {
      voucherNo,
      labourId: labour.id,
      labourName: labour.labourName,
      phoneNumber: labour.phoneNumber ? `+91 ${labour.phoneNumber}` : "",
      dailyWage: dailyWageNum,
      totalWorkingHours: Number(totalWorkingHours.toFixed(2)),
      soapCost,
      totalWorkedDays,
      startDate: new Date(startDate).toLocaleDateString(),
      endDate: new Date(endDate).toLocaleDateString(),
      totalAmount: Number(totalAmount.toFixed(2)),
      totalAmountInWord: totalAmountInWords,
      tableContent: tableData,
      metaOptions: options,
    };

    /** ---------------- GENERATE PDF ---------------- */

    const voucherFile = await generateWeeklyPaymentVoucher(voucherCreationData);

    if (!voucherFile) {
      return notImplementedError(
        res,
        "Unable to create voucher PDF due to an internal error.",
      );
    }

    /** ---------------- CLOUD UPLOAD ---------------- */

    const uploadAsset = (await cloudUploader(
      voucherFile,
      "labour-payment-voucher",
    )) as CloudUploadResult;

    if (!uploadAsset?.publicId) {
      return notImplementedError(
        res,
        "Unable to upload voucher to cloud storage.",
      );
    }

    /** ---------------- SAVE DATABASE ---------------- */

    const entryId = uuid();

    const created = await prisma.generate_weekly_payment.create({
      data: {
        id: entryId,
        labourId: labour.id,
        totalHours: String(totalWorkingHours.toFixed(2)),
        startDate,
        endDate,
        totalPayment: String(totalAmount.toFixed(2)),
        paymentVoucher: uploadAsset,
      },
    });

    if (!created) {
      return notImplementedError(
        res,
        "Unable to store payment voucher record.",
      );
    }

    /** ---------------- RESPONSE ---------------- */

    return <any>res.status(200).json({
      success: true,
      message: "Payment voucher has been created successfully.",
      created,
    });
  } catch (error: unknown) {
    console.error("generatePaymentSheetCtrl error:", error);

    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return internalServerError(res, message);
  }
};

export default generatePaymentSheetCtrl;
