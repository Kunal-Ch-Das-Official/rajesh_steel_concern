import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import successRes from "../../../utils/responses/success-res/successRes";

const delManyRawMaterialTempCtrl = async (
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
      const findRequestedRawItemDetails = await prisma.raw_materials.findUnique(
        {
          where: { id: givenId },
        }
      );

      if (!findRequestedRawItemDetails) {
        return notFoundRes(
          res,
          `Raw material details associated with id:${givenId} do not exist.`
        );
      }

      if (findRequestedRawItemDetails.isRemoved === true) {
        return badRequestRes(
          res,
          `Raw material details associated with id:${givenId} have already been removed from this portal.`
        );
      }

      await prisma.raw_materials.update({
        where: { id: findRequestedRawItemDetails.id },
        data: { isRemoved: true },
      });
    }

    // ✅ Only one response after all updates succeed
    return successRes(
      res,
      "Requested raw material details have been successfully marked as removed from this portal."
    );
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later."
    );
  }
};

export default delManyRawMaterialTempCtrl;
