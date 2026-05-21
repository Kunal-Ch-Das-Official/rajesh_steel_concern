import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import prisma from "../../../prisma";
import cloudDestroyer from "../../../helper/asset-handler/cloudDestroyer";
import { CloudUploadResult } from "../../../types/prisma-extend/TypePrismaExtend";
import { removeCostingSheetLedger } from "../../../ledgers/controllers/costing-sheet-ledger/removeCostingSheetLedger";

const delOneCostingReportPermtCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { costingReportId }: { costingReportId?: string } = req.params;
  try {
    // STEP 1: Fetch both records (no deletes)
    const costingSheetData = await prisma.tender_costing.findUnique({
      where: { id: costingReportId },
    });

    if (!costingSheetData) {
      return notImplementedError(
        res,
        "Unable to remove tender costing sheet. It may not exist.",
      );
    }

    if (costingSheetData.isApproved === true) {
      return unprocessableRes(
        res,
        "Requested costing sheet is already approved by director so it can't be updated.",
      );
    }

    const costingRaw = await prisma.tender_costing_raw_data.findFirst({
      where: { costingSheetId: costingReportId },
    });

    if (!costingRaw) {
      return notImplementedError(
        res,
        "Unable to remove tender costing raw data. It may not exist.",
      );
    }

    // STEP 2: Remove cloud asset BEFORE DB transaction (safe)
    const costingSheetPublicId = (
      costingSheetData.costingSheet as CloudUploadResult
    )?.publicId;

    if (costingSheetPublicId) {
      try {
        await cloudDestroyer(costingSheetPublicId);
      } catch (error) {
        return notImplementedError(
          res,
          "Unable to remove tender costing sheet from cloud. It may not exist.",
        );
      }
    }

    // STEP 3: Do DB delete inside transaction ONLY if everything succeeded
    await prisma.$transaction(async (tx) => {
      await tx.tender_costing_raw_data.delete({
        where: { id: costingRaw.id },
      });

      await tx.tender_costing.delete({
        where: { id: costingReportId },
      });
    });

    costingReportId && (await removeCostingSheetLedger(costingReportId));
    // SUCCESS
    return successRes(
      res,
      "Tender costing sheet and raw data successfully removed.",
    );
  } catch (error: unknown) {
    console.error("Delete costing error:", error);
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong. Please try again later.",
    );
  }
};

export default delOneCostingReportPermtCtrl;
