import { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import { Prisma } from "@prisma/client";
import prisma from "../../prisma";

import unprocessableRes from "../../utils/responses/client-error/unprocessableRes";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import successRes from "../../utils/responses/success-res/successRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";

import cloudUploader from "../../helper/asset-handler/cloudUploader";
import cloudDestroyer from "../../helper/asset-handler/cloudDestroyer";
import margePdfHandler from "../../helper/marge-pdf-handler/margePdfHandler";

import {
  CloudUploadResult,
  TypeConsignee,
  TypeLprDetails,
} from "../../types/prisma-extend/TypePrismaExtend";
import { NotificationService } from "../../notification-engine/NotificationService";
import { sendPushToUsers } from "../../notification-engine/services/sendPushToUsers";

const tenderUploadCtrl = async (req: Request, res: Response): Promise<void> => {
  let globalStorageId: string | null = null;

  try {
    const {
      tenderNo,
      tenderDate,
      requiredItemDescription,
      lprDetails,
      consignee,
    }: {
      tenderNo: string;
      tenderDate: Date | string;
      requiredItemDescription: string;
      lprDetails: TypeLprDetails[];
      consignee: TypeConsignee[];
    } = req.body;

    const files = req.files as Express.Multer.File[];

    // =========================
    // ✅ VALIDATION LAYER
    // =========================
    if (!tenderNo || typeof tenderNo !== "string") {
      return badRequestRes(res, "Valid tender number is required.");
    }

    if (!tenderDate) {
      return badRequestRes(res, "Tender date is required.");
    }

    if (!requiredItemDescription) {
      return badRequestRes(res, "Item description is required.");
    }

    if (!Array.isArray(lprDetails) || lprDetails.length === 0) {
      return badRequestRes(res, "LPR details must be a non-empty array.");
    }

    if (!Array.isArray(consignee) || consignee.length === 0) {
      return badRequestRes(res, "Consignee must be a non-empty array.");
    }

    if (!files || files.length === 0) {
      return badRequestRes(res, "At least one file is required.");
    }

    // =========================
    // ✅ UNIQUE CHECK (PREVENT UPLOAD WASTE)
    // =========================
    const existingTender = await prisma.tender_documents.findUnique({
      where: { tenderNo },
      select: { id: true },
    });

    if (existingTender) {
      return badRequestRes(res, "Tender number already exists.");
    }

    // =========================
    // ✅ FILE PROCESSING
    // =========================
    const mergedFile =
      files.length > 1 ? await margePdfHandler(files) : files[0];

    if (!mergedFile) {
      return unprocessableRes(
        res,
        "Failed to process uploaded documents.",
      );
    }

    // =========================
    // ✅ UPLOAD
    // =========================
    const uploadResult = await cloudUploader(mergedFile, "tender-documents");

    if (!uploadResult) {
      return unprocessableRes(res, "File upload failed.");
    }

    globalStorageId = uploadResult.publicId;

    // =========================
    // ✅ PREPARE DATA
    // =========================
    const lprData: TypeLprDetails[] = lprDetails.map((item) => ({
      ...item,
      id: uuid(),
    }));

    const consigneeData: TypeConsignee[] = consignee.map((item) => ({
      ...item,
      id: uuid(),
    }));

    // =========================
    // ✅ FETCH EMPLOYEES
    // =========================
    const employees = await prisma.users_data.findMany({
      where: { role: "EMPLOYEE", isActive: true },
      select: { id: true, role: true },
    });

    if (!employees.length) {
      return unprocessableRes(res, "No active employees found.");
    }

    // =========================
    // ✅ TRANSACTION
    // =========================
    const tenderRecord = await prisma.$transaction(async (tx) => {
      return await tx.tender_documents.create({
        data: {
          id: uuid(),
          tenderNo,
          tenderDate: new Date(tenderDate),
          itemName: requiredItemDescription,
          othersQuote: { create: lprData },
          tenderFile: uploadResult as CloudUploadResult,
          consignee: { create: consigneeData },
        },
      });
    });

    // =========================
    // ✅ NOTIFICATIONS
    // =========================
    await NotificationService.send({
      title: "New Tender Available",
      message: `Item: ${tenderRecord.itemName}`,
      type: "INFO",
      roles: employees.map((e) => e.role),
      userIds: employees.map((e) => e.id),
    });

    await sendPushToUsers(
      employees.map((e) => e.id),
      {
        title: "Rajesh Steel Concern",
        message: "New tender added. Please create costing.",
        url: "/notifications",
      },
    );

    // =========================
    // ✅ SUCCESS
    // =========================
    return successRes(
      res,
      `Tender created successfully: ${tenderRecord.id}`,
    );
  } catch (error) {
    console.error("Tender upload error:", error);

    // Cleanup uploaded file if error occurs
    if (globalStorageId) {
      await cloudDestroyer(globalStorageId);
    }

    // =========================
    // ✅ HANDLE UNIQUE ERROR (RACE CONDITION SAFE)
    // =========================
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return badRequestRes(
        res,
        "Tender number already exists (duplicate request).",
      );
    }

    return internalServerError(
      res,
      (error as Error).message || "Internal server error",
    );
  }
};

export default tenderUploadCtrl;