import { Request, Response } from "express";
import { v4 as uuid } from "uuid";

import prisma from "../../../prisma";

import internalServerError from "../../../utils/responses/server-error/internalServerError";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import createdRes from "../../../utils/responses/success-res/createdRes";

import cloudUploader from "../../../helper/asset-handler/cloudUploader";
import { CloudUploadResult } from "../../../types/prisma-extend/TypePrismaExtend";

// Optional: central config
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg"];

const releaseInspectionCallCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { purchaseOrderId }: { purchaseOrderId?: string } = req.params;
  const files = req.files as Express.Multer.File[] | undefined;

  const { inspectionDate, callReleaseDate } = req.body;

  try {
    // ✅ Validate purchaseOrderId
    if (!purchaseOrderId) {
      return badRequestRes(res, "Purchase order id is required.");
    }

    // ✅ Validate & parse dates
    let parsedSubmitDate: Date | null = null;
    let parsedInspectionDate: Date | null = null;

    if (callReleaseDate) {
      const date = new Date(callReleaseDate);
      if (isNaN(date.getTime())) {
        return badRequestRes(res, "Invalid submit date.");
      }
      parsedSubmitDate = date;
    }

    if (inspectionDate) {
      const date = new Date(inspectionDate);
      if (isNaN(date.getTime())) {
        return badRequestRes(res, "Invalid inspection date.");
      }
      parsedInspectionDate = date;
    }

    // ✅ Logical validation
    if (
      parsedSubmitDate &&
      parsedInspectionDate &&
      parsedInspectionDate < parsedSubmitDate
    ) {
      return badRequestRes(
        res,
        "Inspection date cannot be before submit date.",
      );
    }

    // ✅ Validate files
    if (files && files.length > 0) {
      for (const file of files) {
        if (file.size > MAX_FILE_SIZE) {
          return badRequestRes(
            res,
            `File ${file.originalname} exceeds 5MB limit.`,
          );
        }

        if (!ALLOWED_TYPES.includes(file.mimetype)) {
          return badRequestRes(
            res,
            `Invalid file type for ${file.originalname}.`,
          );
        }
      }
    }

    // ✅ Check PO existence
    const purchaseOrder = await prisma.purchase_orders.findUnique({
      where: { id: purchaseOrderId },
      include: { inspectionCall: true },
    });

    if (!purchaseOrder) {
      return notFoundRes(res, "Purchase Order not found.");
    }

    const inspectionCount = purchaseOrder.inspectionCall.length;

    // ✅ Upload files in parallel
    let inspectionCallDocs: CloudUploadResult[] = [];

    if (files && files.length > 0) {
      const uploads = await Promise.allSettled(
        files.map((file) => cloudUploader(file, "inspection-call-docs")),
      );

      inspectionCallDocs = uploads
        .filter(
          (res): res is PromiseFulfilledResult<any> =>
            res.status === "fulfilled" && !!res.value,
        )
        .map((res) => ({
          accessUrl: res.value.accessUrl,
          publicId: res.value.publicId,
        }));
    }

    // ✅ DB Transaction
    const result = await prisma.$transaction(async (tx) => {
      const callRecord = await tx.inspection_call.create({
        data: {
          id: uuid(),
          callType:
            inspectionCount === 0 ? "INSPECTION_CALL" : "RE_INSPECTION_CALL",
          purchaseOrderId,
          submittedAt: parsedSubmitDate,
          inspectionDate: parsedInspectionDate,
          isCallUpload: inspectionCallDocs.length > 0,
          callDocument:
            inspectionCallDocs.length > 0 ? inspectionCallDocs : undefined,
        },
      });

      await tx.inspection_process.create({
        data: {
          id: uuid(),
          inspectionCallId: callRecord.id,
          inspectionStatus: "PENDING",
          inspectionResultStatus: "NOT_DONE_YET",
          inspectionDate: parsedInspectionDate,
        },
      });

      return callRecord;
    });

    return createdRes(res, "Inspection call created successfully.");
  } catch (error: unknown) {
    console.error("❌ releaseInspectionCallCtrl error:", error);

    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong. Please try again later.",
    );
  }
};

export default releaseInspectionCallCtrl;
