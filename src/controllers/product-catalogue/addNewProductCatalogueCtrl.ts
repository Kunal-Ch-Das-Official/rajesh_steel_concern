import { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import prisma from "../../prisma";
import { addNewProductCatalogueLedger } from "../../ledgers/controllers/product-catalogue/addNewProductCatalogueLedger";
import { TypeFile } from "../../types/type-files/TypeFiles";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import { CloudUploadResult } from "../../types/prisma-extend/TypePrismaExtend";
import cloudUploader from "../../helper/asset-handler/cloudUploader";
import cloudDestroyer from "../../helper/asset-handler/cloudDestroyer";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import successRes from "../../utils/responses/success-res/successRes";
import { Decimal } from "@prisma/client/runtime/client";

const addNewProductCatalogueCtrl = async (
  req: Request,
  res: Response,
): Promise<any> => {
  const { itemName, itemDescription, itemMeasurement, itemWeight } = req.body;
  const file = req.file as TypeFile | undefined;

  const itemNameTrimmed = typeof itemName === "string" ? itemName.trim() : "";

  const itemDescriptionTrimmed =
    typeof itemDescription === "string" ? itemDescription.trim() : "";

  const itemMeasurementTrimmed =
    typeof itemMeasurement === "string" ? itemMeasurement.trim() : "";

  if (
    !itemNameTrimmed ||
    !itemDescriptionTrimmed ||
    !itemMeasurementTrimmed ||
    itemWeight === undefined
  ) {
    return badRequestRes(res, "All fields are required to proceed.");
  }

  const parsedWeight = Number(itemWeight);
  if (isNaN(parsedWeight)) {
    return badRequestRes(res, "Item weight must be a valid number.");
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (file && !allowedTypes.includes(file.mimetype)) {
    return badRequestRes(res, "Only JPEG, PNG, WEBP images are allowed.");
  }

  let cloudUploadResponse: CloudUploadResult | null = null;

  try {
    if (file) {
      cloudUploadResponse = (await cloudUploader(
        file,
        "produced-items",
      )) as CloudUploadResult;
    }

    const entryId = uuid();

    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product_catalogue.create({
        data: {
          id: entryId,
          itemName: itemNameTrimmed,
          itemDescription: itemDescriptionTrimmed,
          itemMeasurement: itemMeasurementTrimmed,
          itemWeight: new Decimal(parsedWeight) ?? 0.00,
          itemPhoto: cloudUploadResponse ?? null,
        },
      });

      const stock = await tx.produced_item_stock.create({
        data: {
          id: uuid(),
          productId: product.id,
        },
      });

      return { product, stock };
    });

    addNewProductCatalogueLedger({
      id: result.product.id,
      itemName: result.product.itemName,
      itemDescription: result.product.itemDescription,
      itemMeasurement: result.product.itemMeasurement,
      itemWeight: result.product.itemWeight,
      itemPhoto: result.product.itemPhoto as CloudUploadResult,
    }).catch((err) => {
      console.error("Redis ledger failed:", err);
    });

    return successRes(res, "Requested item has been uploaded successfully.");
  } catch (error: unknown) {
    if (cloudUploadResponse?.publicId) {
      cloudDestroyer(cloudUploadResponse.publicId).catch(() => {});
    }

    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to add new item due to internal server error.",
    );
  }
};

export default addNewProductCatalogueCtrl;
