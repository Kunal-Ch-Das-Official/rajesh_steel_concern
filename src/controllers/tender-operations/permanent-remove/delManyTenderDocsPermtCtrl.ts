import { Request, Response } from "express";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import { CloudUploadResult } from "../../../types/prisma-extend/TypePrismaExtend";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";
import cloudDestroyer from "../../../helper/asset-handler/cloudDestroyer";

const delManyTenderDocsPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { docs_id } = req.body;

  if (!docs_id || !Array.isArray(docs_id)) {
    return badRequestRes(
      res,
      "Requested document is invalid or something went wrong. Please try again later "
    );
  } else {
    const removeDocument = async (requireId: string) => {
      const isItemExist = await prisma.tender_documents.findUnique({
        where: {
          id: requireId,
        },
      });

      if (!isItemExist) {
        return notFoundRes(
          res,
          "Requested document with the given id does not exist."
        );
      } else {
        if (!isItemExist || isItemExist.isRemoved === false) {
          return unprocessableRes(
            res,
            "Requested document not been removed yet. Invalid request."
          );
        } else {
          const tenderFiles = isItemExist.tenderFile as CloudUploadResult;

          tenderFiles &&
            (await cloudDestroyer(tenderFiles.publicId).catch((err) => {
              console.log(`Cloud docs was'nt removed due to ${err.message}`);
            }));

          return await prisma.tender_documents.delete({
            where: {
              id: requireId,
            },
            include: { othersQuote: true },
          });
        }
      }
    };

    let removedResponse;
    for (let i = 0; i < docs_id.length; i++) {
      removedResponse = await removeDocument(docs_id[i]);
    }

    if (!removedResponse) {
      return notImplementedError(
        res,
        "Unable to remove requested document due to some internal server error, Please try again later."
      );
    } else {
      return successRes(
        res,
        "Requested document was permanently removed from our records."
      );
    }
  }
};

export default delManyTenderDocsPermtCtrl;
