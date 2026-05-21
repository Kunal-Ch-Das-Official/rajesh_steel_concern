import { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import prisma from "../../../prisma";

import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import createdRes from "../../../utils/responses/success-res/createdRes";

import generateCostingSheet from "../../../pdf/generateCostingSheet";
import cloudUploader from "../../../helper/asset-handler/cloudUploader";
import cloudDestroyer from "../../../helper/asset-handler/cloudDestroyer";

import { TypeCostingInput } from "../../../types/general/TypeGeneral";

import { NotificationService } from "../../../notification-engine/NotificationService";
import { sendPushToUsers } from "../../../notification-engine/services/sendPushToUsers";
import { addCostingSheetLedger } from "../../../ledgers/controllers/costing-sheet-ledger/addCostingSheetLedger";
import { addNewRawMateialsLedger } from "../../../ledgers/controllers/raw-material-ledger/addNewRawMateialsLedger";
import isMaterialAlreadyExistHelper from "../../../ledgers/controllers/raw-material-ledger/isMaterialAlreadyExistHelper";

const createCostingsCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { tenderDocId }: { tenderDocId?: string } = req.params;
  const userId = req.currentUser?.id;

  let uploadedPublicId: string | null = null;

  try {
    /* ================= 1. INPUT & BASE VALIDATION ================= */
    const {
      makingCharges,
      salesPromotion,
      profitMargin,
      freightCharges,
      gstCharges,
      requiredRawItems,
    }: TypeCostingInput = req.body;

    if (!userId) return unprocessableRes(res, "User authentication failed.");
    if (!tenderDocId)
      return unprocessableRes(res, "Invalid tender document ID.");
    if (
      !Array.isArray(makingCharges) ||
      !Array.isArray(freightCharges) ||
      !Array.isArray(requiredRawItems)
    ) {
      return unprocessableRes(res, "Invalid costing input format.");
    }
    if (requiredRawItems.length === 0)
      return unprocessableRes(res, "At least one raw material required.");

    /* ================= 2. FETCH BASE DATA ================= */
    const [employee, tender] = await Promise.all([
      prisma.users_data.findUnique({ where: { id: userId } }),
      prisma.tender_documents.findUnique({
        where: { id: tenderDocId },
        include: { othersQuote: true },
      }),
    ]);

    if (
      !employee ||
      !employee.isActive ||
      !["EMPLOYEE", "DIRECTOR"].includes(employee.role)
    ) {
      return notFoundRes(res, "User not authorized.");
    }

    if (!tender || tender.isRemoved) {
      return notFoundRes(res, "Tender document not found.");
    }

    /* ================= 3. GENERATE & UPLOAD PDF ================= */
    const costingInput: TypeCostingInput = {
      tenderNo: tender.tenderNo,
      itemDescription: tender.itemName,
      requiredRawItems: requiredRawItems.map((rm) => ({
        ...rm,
        ratePerKg: String(rm.ratePerKg),
        weightPerPcs: String(rm.weightPerPcs),
        inwardCarriageCost: String(rm.inwardCarriageCharge),
      })),
      makingCharges,
      salesPromotion,
      profitMargin,
      freightCharges,
      gstCharges,
      lprDocs: tender.othersQuote,
    };

    const costingSheetFile = await generateCostingSheet(costingInput);
    if (!costingSheetFile)
      return unprocessableRes(res, "Failed to generate costing sheet.");

    const uploadResult = await cloudUploader(
      costingSheetFile,
      "tender-costing-sheets",
    );
    if (!uploadResult?.publicId)
      return unprocessableRes(res, "Cloud upload failed.");

    uploadedPublicId = uploadResult.publicId;

    /* ================= 4. DATABASE TRANSACTION ================= */
    const newCosting = await prisma.$transaction(async (tx) => {
      // A. Create main costing record
      const costing = await tx.tender_costing.create({
        data: {
          id: uuid(),
          costingFor: tender.itemName,
          costingSheet: { ...uploadResult },
          isRemoved: false,
          isApproved: false,
          tenderId: tender.id,
          creatorId: employee.id,
        },
      });

      // B. Handle Raw Materials (Avoid Duplicates)
      const rawMaterialIds: string[] = [];
      const incomingIds = requiredRawItems
        .map((r) => r.id)
        .filter(Boolean) as string[];

      // Pre-fetch all existing materials to avoid nested queries
      const existingMaterials = incomingIds.length
        ? await tx.raw_materials.findMany({
            where: { id: { in: incomingIds } },
          })
        : [];

      const existingMap = new Map(existingMaterials.map((m) => [m.id, m]));

      for (const rm of requiredRawItems) {
        const existing = rm.id ? existingMap.get(rm.id) : null;

        if (existing) {
          // Case: Material exists - Use existing reference
          rawMaterialIds.push(existing.id);
        } else {
          // Case: New material - Create it
          const created = await tx.raw_materials.create({
            data: {
              id: uuid(),
              itemName: rm.itemName,
              ratePerKg: Number(rm.ratePerKg),
              weightPerPcs: Number(rm.weightPerPcs),
              inwardCarriageCharge: Number(rm.inwardCarriageCharge),
            },
          });

          // Register in Ledger if it's truly new
          const isExistOnLedger = await isMaterialAlreadyExistHelper(
            created.id,
          );
          if (!isExistOnLedger) {
            await addNewRawMateialsLedger({
              id: created.id,
              itemName: created.itemName,
              ratePerKg: created.ratePerKg,
              weightPerPcs: created.weightPerPcs,
              inwardCharge: created.inwardCarriageCharge,
            });
          }
          rawMaterialIds.push(created.id);
        }
      }

      // C. Store Costing Raw Data (Relationship)
      const costingRawData = await tx.tender_costing_raw_data.create({
        data: {
          id: uuid(),
          itemDescription: tender.itemName,
          rawMaterials: {
            connect: rawMaterialIds.map((id) => ({ id })),
          },
          makingCharges: JSON.parse(JSON.stringify(makingCharges)),
          freightCharges: JSON.parse(JSON.stringify(freightCharges)),
          salesPromotion: String(salesPromotion),
          profitMargin: String(profitMargin),
          gstCharges: String(gstCharges),
          costingSheetRel: {
            connect: { id: costing.id },
          },
        },
        include: {
          rawMaterials: true,
        },
      });

      // D. Update Costing Sheet Ledger
      await addCostingSheetLedger({
        id: costingRawData.id,
        requiredRawItems: costingRawData.rawMaterials.map((item) => ({
          id: item.id,
          itemName: item.itemName,
          ratePerKg: String(item.ratePerKg),
          weightPerPcs: String(item.weightPerPcs),
          inwardCarriageCost: String(item.inwardCarriageCharge),
          createdAt: item.createdAt.toISOString(),
          updatedAt: item.updatedAt?.toISOString() || new Date().toISOString(),
          isRemoved: item.isRemoved,
        })),
        itemDescription: costingRawData.itemDescription,
        makingCharges,
        salesPromotion: String(costingRawData.salesPromotion),
        profitMargin: String(costingRawData.profitMargin),
        freightCharges,
        gstCharges: String(costingRawData.gstCharges),
      });

      return costing;
    });

    /* ================= 5. NOTIFICATIONS ================= */
    const directors = await prisma.users_data.findMany({
      where: { role: "DIRECTOR", isActive: true },
      select: { id: true },
    });

    const directorIds = directors.map((d) => d.id);

    await Promise.all([
      NotificationService.send({
        title: "New Costing Sheet Created",
        message: `Item: ${newCosting.costingFor}`,
        type: "INFO",
        roles: ["DIRECTOR"],
        userIds: directorIds,
      }),
      sendPushToUsers(directorIds, {
        title: "Rajesh Steel Concern",
        message: `New costing sheet created. ${newCosting.costingFor}`,
        url: "/manage-tender",
      }),
    ]);

    return createdRes(
      res,
      `Costing created successfully. Costing ID: ${newCosting.id}`,
    );
  } catch (error: unknown) {
    console.error("Create Costing Error:", error);
    if (uploadedPublicId) {
      await cloudDestroyer(uploadedPublicId).catch(() => null);
    }
    return internalServerError(
      res,
      (error as Error).message || "Failed to create costing.",
    );
  }
};

export default createCostingsCtrl;
