import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import prisma from "../../../prisma";

import unauthorizedRes from "../../../utils/responses/client-error/unauthorizedRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import successRes from "../../../utils/responses/success-res/successRes";

import generateCostingSheet from "../../../pdf/generateCostingSheet";
import cloudUploader from "../../../helper/asset-handler/cloudUploader";
import cloudDestroyer from "../../../helper/asset-handler/cloudDestroyer";

import {
  TypeCostingInput,
  TypeUpdateCostingInput,
  TypeRequiredRawMaterialProps,
  TypeMakingCharges,
  TypeFreightCharges,
} from "../../../types/general/TypeGeneral";

import { CloudUploadResult } from "../../../types/prisma-extend/TypePrismaExtend";

import { NotificationService } from "../../../notification-engine/NotificationService";
import { sendPushToUsers } from "../../../notification-engine/services/sendPushToUsers";

import { removeCostingSheetLedger } from "../../../ledgers/controllers/costing-sheet-ledger/removeCostingSheetLedger";
import { addCostingSheetLedger } from "../../../ledgers/controllers/costing-sheet-ledger/addCostingSheetLedger";
import { addNewRawMateialsLedger } from "../../../ledgers/controllers/raw-material-ledger/addNewRawMateialsLedger";
import { Decimal } from "@prisma/client/runtime/client";
import isMaterialAlreadyExistHelper from "../../../ledgers/controllers/raw-material-ledger/isMaterialAlreadyExistHelper";

const updateRejectedSheetCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { costingId }: { costingId?: string } = req.params;
  const { currentUser } = req;

  try {
    /* ================= AUTH ================= */

    if (!currentUser) {
      return unauthorizedRes(res, "User not authorized.");
    }

    if (!costingId) {
      return unprocessableRes(res, "Costing id is required.");
    }

    /* ================= FETCH DATA ================= */

    const costing = await prisma.tender_costing.findUnique({
      where: { id: costingId },
      include: {
        tenderDocs: {
          include: {
            othersQuote: true,
          },
        },
        rawCostingData: {
          include: { rawMaterials: true },
        },
      },
    });

    if (!costing || costing.rawCostingData.length === 0) {
      return notFoundRes(res, "Costing data not found.");
    }

    if (costing.isApproved === true) {
      return unprocessableRes(res, "Approved costing cannot be updated.");
    }

    const rawData = costing.rawCostingData[0];
    const body: TypeUpdateCostingInput = req.body;

    /* ================= MERGE OLD + NEW ================= */

    const costingInput: TypeCostingInput = {
      tenderNo: costing.tenderDocs.tenderNo,
      itemDescription: rawData.itemDescription,

      requiredRawItems: (body.requiredRawItems ??
        rawData.rawMaterials) as TypeRequiredRawMaterialProps[],

      makingCharges: (body.makingCharges ?? rawData.makingCharges) as any,

      salesPromotion: body.salesPromotion ?? rawData.salesPromotion,

      profitMargin: body.profitMargin ?? rawData.profitMargin,

      freightCharges: (body.freightCharges ?? rawData.freightCharges) as any,

      gstCharges: body.gstCharges ?? rawData.gstCharges,

      lprDocs: costing.tenderDocs.othersQuote,
    };

    /* ================= PDF GENERATION ================= */

    const pdfBuffer = await generateCostingSheet(costingInput);

    if (!pdfBuffer) {
      return unprocessableRes(res, "PDF generation failed.");
    }

    const uploadResult = await cloudUploader(
      pdfBuffer,
      "tender-costing-sheets",
    );

    if (!uploadResult?.publicId) {
      return unprocessableRes(res, "PDF upload failed.");
    }

    const oldPublicId =
      (costing.costingSheet as CloudUploadResult)?.publicId ?? null;

    /* ================= TRANSACTION ================= */

    await prisma.$transaction(async (tx) => {
      /* 1️⃣ Update costing master */

      await tx.tender_costing.update({
        where: { id: costingId },
        data: {
          costingSheet: uploadResult as CloudUploadResult,
          isApproved: null,
          approvedBy: null,
          amendment: true,
          updatedAt: new Date(),
        },
      });

      /* 2️⃣ Remove old raw materials */

      if (rawData.rawMaterials.length > 0) {
        await tx.raw_materials.deleteMany({
          where: {
            id: {
              in: rawData.rawMaterials.map((rm) => rm.id),
            },
          },
        });
      }

      /* 3️⃣ Create new raw materials */

      const createdRawMaterials = await Promise.all(
        costingInput.requiredRawItems.map(async (rm) => {
          const createdMaterial = await tx.raw_materials.create({
            data: {
              itemName: rm.itemName,
              ratePerKg: Number(rm.ratePerKg),
              weightPerPcs: Number(rm.weightPerPcs),
              inwardCarriageCharge: Number(rm.inwardCarriageCharge),
            },
          });

          const isExistOnLedger = await isMaterialAlreadyExistHelper(
            createdMaterial.id,
          );

          if (isExistOnLedger === false) {
            await addNewRawMateialsLedger({
              id: createdMaterial.id,
              itemName: rm.itemName,
              ratePerKg: new Decimal(rm.ratePerKg),
              weightPerPcs: new Decimal(rm.weightPerPcs),
              inwardCharge: new Decimal(rm.inwardCarriageCharge),
            });
          }

          return createdMaterial;
        }),
      );

      /* 4️⃣ Update costing raw data */

      const updatedRawData = await tx.tender_costing_raw_data.update({
        where: { id: rawData.id },
        data: {
          rawMaterials: {
            set: [],
            connect: createdRawMaterials.map((rm) => ({
              id: rm.id,
            })),
          },

          makingCharges:
            costingInput.makingCharges as unknown as Prisma.InputJsonValue,

          freightCharges:
            costingInput.freightCharges as unknown as Prisma.InputJsonValue,

          salesPromotion: String(costingInput.salesPromotion),

          profitMargin: String(costingInput.profitMargin),

          gstCharges: String(costingInput.gstCharges),

          updatedAt: new Date(),
        },
        include: {
          rawMaterials: true,
        },
      });

      /* ================= LEDGER ================= */

      await removeCostingSheetLedger(updatedRawData.id);

      const ledgerData = {
        id: updatedRawData.id,

        requiredRawItems: updatedRawData.rawMaterials.map((item) => ({
          id: item.id,
          itemName: item.itemName,
          ratePerKg: String(item.ratePerKg),
          weightPerPcs: String(item.weightPerPcs),
          inwardCarriageCost: String(item.inwardCarriageCharge),
          createdAt: item.createdAt.toISOString(),
          updatedAt: item.updatedAt?.toISOString() || new Date().toISOString(),
          isRemoved: item.isRemoved,
        })),

        itemDescription: updatedRawData.itemDescription,

        makingCharges: Array.isArray(updatedRawData.makingCharges)
          ? (updatedRawData.makingCharges as unknown as TypeMakingCharges[])
          : [],

        salesPromotion: String(updatedRawData.salesPromotion),

        profitMargin: String(updatedRawData.profitMargin),

        freightCharges: Array.isArray(updatedRawData.freightCharges)
          ? (updatedRawData.freightCharges as unknown as TypeFreightCharges[])
          : [],

        gstCharges: String(updatedRawData.gstCharges),
      };

      await addCostingSheetLedger(ledgerData);
    });

    /* ================= CLEANUP OLD PDF ================= */

    if (oldPublicId) {
      try {
        await cloudDestroyer(oldPublicId);
      } catch {
        console.warn("Old PDF deletion failed");
      }
    }

    /* ================= NOTIFICATIONS ================= */

    const directors = await prisma.users_data.findMany({
      where: { role: "DIRECTOR", isActive: true },
      select: { id: true, role: true },
    });

    const directorIds = directors.map((d) => d.id);
    const directorRoles = directors.map((d) => d.role);

    await NotificationService.send({
      title: "The Rejected Costing Sheet Has Been Updated. Please Check.",
      message: `Item Description: ${rawData.itemDescription}`,
      type: "INFO",
      roles: directorRoles,
      userIds: directorIds,
    });

    await sendPushToUsers(directorIds, {
      title: "Rajesh Steel Concern",
      message: `Rejected costing sheet has been amended. ${rawData.itemDescription}`,
      url: "/approve-costing",
    });

    return successRes(res, "Costing updated successfully.");
  } catch (error: unknown) {
    console.error("Update Costing Error:", error);

    return internalServerError(
      res,
      (error as Error).message || "Failed to update costing.",
    );
  }
};

export default updateRejectedSheetCtrl;
