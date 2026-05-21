import { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import prisma from "../../prisma";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import convertDMYToISO from "../../helper/iso-string-converter/convertDMYToISO";
import successRes from "../../utils/responses/success-res/successRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import { Decimal } from "@prisma/client/runtime/client";

const addNewPurchaseRecordsCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { rawMaterialsData } = req.body as {
    rawMaterialsData: {
      quantity?: number; 
      weight?: number | Decimal;
      materialId: string;
      purchaseDate: string;
      itemMovedTo: string;
      sellerName: string;
    }[];
  };

  const { purchaseOrderId }: { purchaseOrderId?: string } = req.params;

  try {
    if (!purchaseOrderId) {
      return badRequestRes(res, "purchaseOrderId is required.");
    }

    if (!Array.isArray(rawMaterialsData) || rawMaterialsData.length === 0) {
      return badRequestRes(res, "rawMaterialsData must be a non-empty array.");
    }

    const materialIds = rawMaterialsData.map((i) => i.materialId);

    if (new Set(materialIds).size !== materialIds.length) {
      return badRequestRes(res, "Duplicate material IDs found.");
    }

    const rawMaterials = await prisma.raw_materials.findMany({
      where: { id: { in: materialIds } },
    });

    if (rawMaterials.length !== materialIds.length) {
      return badRequestRes(res, "Invalid raw material IDs.");
    }

    const purchaseOrder = await prisma.purchase_orders.findUnique({
      where: { id: purchaseOrderId },
      include: {
        rawMaterialPurchase: { select: { rawMaterialId: true } },
      },
    });

    if (!purchaseOrder) {
      return notFoundRes(res, "Purchase order not found.");
    }

    const alreadyAddedMaterialIds = new Set(
      purchaseOrder.rawMaterialPurchase.map((i) => i.rawMaterialId),
    );

    for (const item of rawMaterialsData) {
      if (alreadyAddedMaterialIds.has(item.materialId)) {
        return badRequestRes(
          res,
          `Material already exists in PO: ${item.materialId}`,
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      for (const item of rawMaterialsData) {
        const material = rawMaterials.find((m) => m.id === item.materialId)!;

        if (!material.ratePerKg || !material.weightPerPcs) {
          throw new Error(`Rate/weight missing for material ${material.id}`);
        }

        // ✅ VALIDATION: Only one allowed
        if (
          (item.quantity && item.weight) ||
          (!item.quantity && !item.weight)
        ) {
          throw new Error(
            `Provide either quantity OR weight for material ${item.materialId}`,
          );
        }

        // ✅ CALCULATIONS
        let quantityNos: number;
        let quantityKgs: number | Decimal;

        if (item.quantity) {
          quantityNos = item.quantity;
          quantityKgs = Number(item.quantity) * Number(material.weightPerPcs);
        } else {
          quantityKgs = item.weight!;
          quantityNos = Number(item.weight) / Number(material.weightPerPcs);
        }

        const totalCost = new Decimal(quantityKgs).mul(
          new Decimal(material.ratePerKg),
        );

        const purchaseRecord = await tx.raw_goods_purchase.create({
          data: {
            id: uuid(),
            rawMaterialId: item.materialId,
            quantity: quantityNos,
            weight: new Decimal(quantityKgs),
            totalCost,
            dateOfPurchase: convertDMYToISO(item.purchaseDate),
            purchaseOrderId,
            sellerName: item.sellerName,
          },
        });

        const stock = await tx.raw_material_stock.findUnique({
          where: { rawMaterialId: item.materialId },
        });

        if (!stock) {
          throw new Error(`Stock not found for material ${item.materialId}`);
        }

        await tx.raw_material_stock.update({
          where: { id: stock.id },
          data: {
            availableQtyNos: { increment: quantityNos },
            availableQtyKgs: {
              increment: new Decimal(quantityKgs),
            },
          },
        });

        await tx.stock_movement_record.create({
          data: {
            id: uuid(),
            rawMaterialStockId: stock.id,
            typeOfMovement: "NEW_PURCHASE",
            rawPurchaseId: purchaseRecord.id,
            movementQtyNos: quantityNos,
            itemMovedTo: item.itemMovedTo,
            itemMovedFrom: item.sellerName,
          },
        });
      }
    });

    return successRes(res, "Purchase records added successfully.");
  } catch (error) {
    console.error("Error:", error);
    return internalServerError(
      res,
      error instanceof Error ? error.message : "Server error",
    );
  }
};

export default addNewPurchaseRecordsCtrl;
