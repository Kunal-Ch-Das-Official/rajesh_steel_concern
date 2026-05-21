import { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import prisma from "../../prisma";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import createdRes from "../../utils/responses/success-res/createdRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import { Decimal } from "@prisma/client/runtime/client";

const purchaseSingleRawGoodsRecordCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const {
    purchaseOrderId,
    quantity,
    quantityWeight, // ✅ NEW FIELD
    materialId,
    purchaseDate,
    itemMovedTo,
    sellerName,
  } = req.body as {
    purchaseOrderId: string;
    quantity?: number;
    quantityWeight?: number | Decimal;
    materialId: string;
    purchaseDate: string;
    itemMovedTo: string;
    sellerName: string;
  };

  try {
    /* ------------------------- BASIC VALIDATION ------------------------- */

    if (
      !purchaseOrderId ||
      !materialId ||
      !purchaseDate ||
      !itemMovedTo ||
      !sellerName
    ) {
      return badRequestRes(res, "All fields are required.");
    }

    // ✅ VALIDATE: only one allowed
    if (!quantity && !quantityWeight) {
      return badRequestRes(
        res,
        "Provide either quantity OR weight (only one is allowed).",
      );
    }

    if (quantity && (!Number.isInteger(quantity) || quantity <= 0)) {
      return badRequestRes(res, "Quantity must be a positive integer.");
    }

    if (quantityWeight && Number(quantityWeight) <= 0) {
      return badRequestRes(res, "Weight must be a positive number.");
    }

    /* ------------------------- CHECK PO ------------------------- */

    const purchaseOrder = await prisma.purchase_orders.findUnique({
      where: { id: purchaseOrderId },
    });

    if (!purchaseOrder) {
      return notFoundRes(res, "Purchase order not found.");
    }

    /* ------------------------- CHECK MATERIAL ------------------------- */

    const material = await prisma.raw_materials.findUnique({
      where: { id: materialId },
      include: { stock: true },
    });

    if (!material) {
      return notFoundRes(res, "Raw material not found.");
    }

    if (material.ratePerKg == null || material.weightPerPcs == null) {
      return badRequestRes(
        res,
        "Raw material rate or weight is not configured.",
      );
    }

    /* ------------------------- CALCULATIONS ------------------------- */

    let quantityNos: number;
    let quantityKgs: Decimal | number;

    if (quantity) {
      quantityNos = quantity;
      quantityKgs = Number(quantity) * Number(material.weightPerPcs);
    } else {
      quantityKgs = quantityWeight!;
      quantityNos = Number(quantityWeight) / Number(material.weightPerPcs);

      // Optional rounding (recommended)
      quantityNos = Math.round(quantityNos);
    }

    const totalCost = new Decimal(quantityKgs).mul(
      new Decimal(material.ratePerKg),
    );

    /* ------------------------- TRANSACTION ------------------------- */

    await prisma.$transaction(async (tx) => {
      let stock = material.stock;

      if (!stock) {
        stock = await tx.raw_material_stock.create({
          data: {
            id: uuid(),
            rawMaterialId: material.id,
            availableQtyNos: 0,
            availableQtyKgs: 0,
          },
        });
      }

      const purchaseRecord = await tx.raw_goods_purchase.create({
        data: {
          id: uuid(),
          purchaseOrderId,
          rawMaterialId: material.id,
          quantity: quantityNos,
          weight: new Decimal(quantityKgs),
          dateOfPurchase: new Date(purchaseDate),
          totalCost,
          sellerName,
        },
      });

      await tx.stock_movement_record.create({
        data: {
          id: uuid(),
          rawMaterialStockId: stock.id,
          typeOfMovement: "NEW_PURCHASE",
          rawPurchaseId: purchaseRecord.id,
          movementQtyNos: quantityNos,
          itemMovedTo,
          itemMovedFrom: sellerName,
        },
      });

      await tx.raw_material_stock.update({
        where: { id: stock.id },
        data: {
          availableQtyNos: {
            increment: quantityNos,
          },
          availableQtyKgs: {
            increment: new Decimal(quantityKgs),
          },
        },
      });
    });

    return createdRes(
      res,
      "Raw material purchased successfully (quantity/weight handled correctly).",
    );
  } catch (error) {
    console.error("purchaseSingleRawGoodsRecordCtrl error:", error);
    return internalServerError(
      res,
      error instanceof Error ? error.message : "Server error",
    );
  }
};

export default purchaseSingleRawGoodsRecordCtrl;
