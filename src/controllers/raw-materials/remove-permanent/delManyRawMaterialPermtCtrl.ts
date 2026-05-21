import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import successRes from "../../../utils/responses/success-res/successRes";

const delManyRawMaterialPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { itemsId } = req.body;

  if (!Array.isArray(itemsId) || itemsId.length === 0) {
    return unprocessableRes(
      res,
      "Invalid request. 'itemsId' must be a non-empty array."
    );
  }

  try {
    for (const givenId of itemsId) {
      const findRequestedRawMaterial = await prisma.raw_materials.findUnique({
        where: { id: givenId, isRemoved: true },
      });

      if (!findRequestedRawMaterial) {
        return notFoundRes(res, `Raw materials id:${givenId} does not exist.`);
      }

      if (findRequestedRawMaterial.isRemoved === true) {
        await prisma.raw_materials.delete({
          where: { id: findRequestedRawMaterial.id },
        });
      } else {
        return badRequestRes(
          res,
          `Request is invalid. raw material id:${givenId} is not marked as removed yet.`
        );
      }
    }

    // If all deletions succeeded
    return successRes(
      res,
      "Requested raw material details have been successfully removed."
    );
  } catch (error: unknown) {
    return internalServerError(
      res,
      "Something went wrong, Please try again later."
    );
  }
};

export default delManyRawMaterialPermtCtrl;
