import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";

const fetchRawMaterialCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
const { itemId }: {itemId?: string} = req.params;
  try {
    if (itemId) {
      const fetchReqRawMaterial = await prisma.raw_materials.findUnique({
        where: {
          id: itemId,
          isRemoved: false,
        },
        include: {
          rawGoodsPurchases: true,
          stock: {
            include: {
              movementRecord: true,
            },
          },
        },
      });

      if (!fetchReqRawMaterial) {
        return notFoundRes(
          res,
          "Requested raw material details was not found, Please check the credential and try again.",
        );
      } else {
        return <any>res.status(200).json(fetchReqRawMaterial);
      }
    } else {
      const fetchAllRawMaterial = await prisma.raw_materials.findMany({});

      const allRawMaterials = fetchAllRawMaterial.filter((data) => {
        return data.isRemoved === false;
      });
      return <any>res.status(200).json(allRawMaterials);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, Please try again later.",
    );
  }
};

export default fetchRawMaterialCtrl;
