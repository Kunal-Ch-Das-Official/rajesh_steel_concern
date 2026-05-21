import { Request, Response } from "express";
import prisma from "../../prisma";
import { Prisma } from "@prisma/client";

import { TypeFile } from "../../types/type-files/TypeFiles";
import { CloudUploadResult } from "../../types/prisma-extend/TypePrismaExtend";

import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";

import cloudUploader from "../../helper/asset-handler/cloudUploader";
import cloudDestroyer from "../../helper/asset-handler/cloudDestroyer";

const updateProductCatalogueCtrl = async (
  req: Request,
  res: Response,
): Promise<any> => {
  const { itemId }: { itemId?: string } = req.params;

  /* ---------------- PARAM VALIDATION ---------------- */
  if (!itemId || typeof itemId !== "string") {
    return notFoundRes(res, "Invalid or missing product identifier.");
  }

  /* ---------------- BODY & FILE PREP ---------------- */
  const body = req.body ?? {};
  const file = req.file as TypeFile | undefined;

  const itemName =
    typeof body.itemName === "string" ? body.itemName.trim() : undefined;

  const itemDescription =
    typeof body.itemDescription === "string"
      ? body.itemDescription.trim()
      : undefined;

  const itemMeasurement =
    typeof body.itemMeasurement === "string"
      ? body.itemMeasurement.trim()
      : undefined;

  const itemWeightRaw =
    typeof body.itemWeight === "string" ? body.itemWeight.trim() : undefined;

  /* ---------------- FILE VALIDATION ---------------- */
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (file && !allowedTypes.includes(file.mimetype)) {
    return res.status(400).json({
      success: false,
      message: "Invalid file type",
      details: "Only JPEG, PNG, WEBP images are allowed.",
    });
  }

  try {
    /* ---------------- FETCH EXISTING ---------------- */
    const existingItem = await prisma.product_catalogue.findUnique({
      where: { id: itemId },
    });

    if (!existingItem) {
      return notFoundRes(
        res,
        "Requested product catalogue item was not found.",
      );
    }

    const previousPhoto = existingItem.itemPhoto as CloudUploadResult | null;
    const previousPublicId = previousPhoto?.publicId ?? null;

    /* ---------------- UPLOAD NEW IMAGE ---------------- */
    let uploadedImage: CloudUploadResult | null = null;

    if (file) {
      uploadedImage = (await cloudUploader(
        file,
        "produced-items",
      )) as CloudUploadResult;

      if (!uploadedImage?.publicId) {
        return internalServerError(
          res,
          "Failed to upload image. Please try again.",
        );
      }
    }

    /* ---------------- BUILD UPDATE PAYLOAD ---------------- */
    const updateData: Prisma.product_catalogueUpdateInput = {};

    if (itemName !== undefined) {
      updateData.itemName = itemName;
    }

    if (itemDescription !== undefined) {
      updateData.itemDescription = itemDescription;
    }

    if (itemMeasurement !== undefined) {
      updateData.itemMeasurement = itemMeasurement;
    }

    if (itemWeightRaw !== undefined) {
      const parsedWeight = Number(itemWeightRaw);

      if (isNaN(parsedWeight)) {
        return res.status(400).json({
          success: false,
          message: "Invalid item weight",
          details: "Item weight must be a valid number.",
        });
      }

      // ✅ Prisma Decimal safe assignment
      updateData.itemWeight = new Prisma.Decimal(parsedWeight);
    }

    if (uploadedImage) {
      updateData.itemPhoto = uploadedImage;
    }

    /* ---------------- NO CHANGES ---------------- */
    if (Object.keys(updateData).length === 0) {
      return res.status(200).json({
        success: true,
        message: "No changes detected.",
        details: "The product catalogue item remains unchanged.",
        data: existingItem,
      });
    }

    /* ---------------- UPDATE DATABASE ---------------- */
    const updatedItem = await prisma.product_catalogue.update({
      where: { id: itemId },
      data: updateData,
    });

    /* ---------------- CLEAN OLD IMAGE ---------------- */
    if (previousPublicId && uploadedImage?.publicId) {
      cloudDestroyer(previousPublicId).catch((err) =>
        console.error("Failed to delete old image:", err),
      );
    }

    /* ---------------- SUCCESS RESPONSE ---------------- */
    return res.status(200).json({
      success: true,
      message: "Product catalogue updated successfully.",
      details: "Your changes have been saved.",
      data: updatedItem,
    });
  } catch (error: unknown) {
    console.error("updateProductCatalogueCtrl error:", error);

    return internalServerError(
      res,
      (error as Error)?.message ??
        "Something went wrong, please try again later.",
    );
  }
};

export default updateProductCatalogueCtrl;
