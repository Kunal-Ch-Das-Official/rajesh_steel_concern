import { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import { Decimal } from "@prisma/client/runtime/client";
import prisma from "../../prisma";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import createdRes from "../../utils/responses/success-res/createdRes";

const purchaseRawGoodsLaterCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      purchaseOrderId,
      consigneeWiseProductionRecordId,
      quantity,
      quantityWeight,
      materialId,
      purchaseDate,
      itemMovedTo,
      sellerName,
    } = req.body as {
      consigneeWiseProductionRecordId: string;
      purchaseOrderId: string;
      quantity: number;
      quantityWeight: number;
      materialId: string;
      purchaseDate: string;
      itemMovedTo: string;
      sellerName: string;
    };

    // ✅ REQUIRED FIELD VALIDATION
    if (
      !purchaseOrderId ||
      !materialId ||
      !purchaseDate ||
      !itemMovedTo ||
      !sellerName ||
      !consigneeWiseProductionRecordId
    ) {
      return badRequestRes(res, "All fields are required.");
    }

    // ✅ LOGIC VALIDATION: ENSURE AT LEAST ONE UNIT HAS A VALUE > 0
    if (
      (!quantity || quantity <= 0) &&
      (!quantityWeight || quantityWeight <= 0)
    ) {
      return badRequestRes(
        res,
        "Provide a valid quantity (Nos) or weight (Kgs). Both cannot be zero.",
      );
    }

    // ✅ FETCH MATERIAL
    const material = await prisma.raw_materials.findUnique({
      where: { id: materialId },
      include: { stock: true },
    });

    if (!material) {
      return notFoundRes(res, "Raw material not found.");
    }

    if (!material.ratePerKg || !material.weightPerPcs) {
      return badRequestRes(
        res,
        "Raw material ratePerKg or weightPerPcs is not configured.",
      );
    }

    const weightPerPcs = new Decimal(material.weightPerPcs);
    const ratePerKg = new Decimal(material.ratePerKg);

    let finalQtyNos: number;
    let finalQtyKgs: Decimal;

    /* ------------------------- UNIT CALCULATION LOGIC ------------------------- */

    // CASE 1: Both provided - check for physical mismatch based on material config
    if (quantity > 0 && quantityWeight > 0) {
      const expectedKgs = new Decimal(quantity).mul(weightPerPcs);
      const providedKgs = new Decimal(quantityWeight);
      const diff = expectedKgs.sub(providedKgs).abs();

      if (diff.greaterThan(0.01)) {
        // 10 gram tolerance
        return badRequestRes(
          res,
          `Mismatch: ${quantity} nos should be approx ${expectedKgs.toFixed(3)} kg.`,
        );
      }
      finalQtyNos = quantity;
      finalQtyKgs = providedKgs;
    }
    // CASE 2: Only Nos provided (quantityWeight is 0 or null)
    else if (quantity > 0) {
      finalQtyNos = quantity;
      finalQtyKgs = new Decimal(quantity).mul(weightPerPcs);
    }
    // CASE 3: Only Kgs provided (quantity is 0 or null)
    else {
      finalQtyKgs = new Decimal(quantityWeight);
      // Derive Nos from weight: floor to avoid fractional items in stock
      finalQtyNos = finalQtyKgs
        .div(weightPerPcs)
        .toDecimalPlaces(0, Decimal.ROUND_FLOOR)
        .toNumber();
    }

    // ✅ CALCULATE TOTAL COST
    const totalCost = finalQtyKgs.mul(ratePerKg);

    /* ------------------------- DATABASE TRANSACTION ------------------------- */
    await prisma.$transaction(async (tx) => {
      // 1. ENSURE BASE STOCK RECORD EXISTS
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

      // 2. CREATE THE CORE PURCHASE RECORD
      const purchaseRecord = await tx.raw_goods_purchase.create({
        data: {
          id: uuid(),
          purchaseOrderId,
          rawMaterialId: material.id,
          quantity: finalQtyNos,
          weight: finalQtyKgs,
          dateOfPurchase: new Date(purchaseDate),
          totalCost,
          sellerName,
        },
      });

      // 3. LOG THE MOVEMENT RECORD
      await tx.stock_movement_record.create({
        data: {
          id: uuid(),
          rawMaterialStockId: stock.id,
          typeOfMovement: "NEW_PURCHASE",
          rawPurchaseId: purchaseRecord.id,
          movementQtyNos: finalQtyNos,
          itemMovedTo, // e.g., "Jangalpur"
          itemMovedFrom: sellerName,
        },
      });

      // 4. UPDATE GLOBAL RAW MATERIAL STOCK
      await tx.raw_material_stock.update({
        where: { id: stock.id },
        data: {
          availableQtyNos: { increment: finalQtyNos },
          availableQtyKgs: { increment: finalQtyKgs },
        },
      });

      // 5. ASSIGN STOCK TO SPECIFIC CONSIGNEE PRODUCTION RECORD
      // This links the purchase specifically to the target consignee
      await tx.process_assign_stock.create({
        data: {
          consigneeWiseProductionId: consigneeWiseProductionRecordId,
          rawMaterialId: materialId,
          availableQtyNos: finalQtyNos,
          availableQtyKgs: finalQtyKgs,
        },
      });
    });

    return createdRes(
      res,
      `Successfully purchased and assigned ${finalQtyNos} Nos (${finalQtyKgs.toFixed(2)} Kgs) to ${itemMovedTo}.`,
    );
  } catch (error) {
    console.error("purchaseRawGoodsLaterCtrl Error:", error);
    return badRequestRes(res, "Transaction failed. Please verify your inputs.");
  }
};

export default purchaseRawGoodsLaterCtrl;
