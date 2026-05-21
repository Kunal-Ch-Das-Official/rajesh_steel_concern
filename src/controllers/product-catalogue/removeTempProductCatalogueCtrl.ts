import { Request, Response } from "express";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import successRes from "../../utils/responses/success-res/successRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";

const removeTempProductCatalogueCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { productId }: { productId?: string } = req.params;
  try {
    const isCatalogueExist = await prisma.product_catalogue.findUnique({
      where: {
        id: productId,
        isRemoved: false,
      },
    });

    if (!isCatalogueExist) {
      return notFoundRes(
        res,
        "Requested product catalogue was not found, Please check the credential and try again.",
      );
    } else {
      const updateStatus = await prisma.product_catalogue.update({
        where: {
          id: isCatalogueExist.id,
        },
        data: {
          isRemoved: true,
        },
      });

      if (!updateStatus) {
        return notImplementedError(
          res,
          "Something went wrong, Unable to remove the data due to some technical error please try again later.",
        );
      } else {
        return successRes(
          res,
          "Requested product has been removed successfully.",
        );
      }
    }
  } catch (error: unknown) {
    internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again or contact to support.",
    );
  }
};

export default removeTempProductCatalogueCtrl;
