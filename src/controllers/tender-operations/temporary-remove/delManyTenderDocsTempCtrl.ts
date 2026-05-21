import { Request, Response } from "express";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const delManyTenderDocsTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { document_ids } = req.body;

  if (!Array.isArray(document_ids)) {
    return badRequestRes(
      res,
      "Requested document ids are missing. Document ids are required to proceed."
    );
  } else {
    let deleteResponse;

    const removeDocuments = async (requireId: string) => {
      const findRequestedDocs = await prisma.tender_documents.findUnique({
        where: {
          id: requireId,
        },
      });

      if (!findRequestedDocs) {
        return notFoundRes(
          res,
          "Requested document is not exist, or something went wrong."
        );
      } else {
        return await prisma.tender_documents.update({
          where: {
            id: requireId,
          },
          data: {
            isRemoved: true,
          },
        });
      }
    };

    for (let i = 0; i < document_ids.length; i++) {
      deleteResponse = await removeDocuments(document_ids[i]);
    }

    if (!deleteResponse) {
      return notImplementedError(
        res,
        "Something went wrong, please try again later."
      );
    } else {
      return successRes(res, "Requested item has been removed.");
    }
  }
};

export default delManyTenderDocsTempCtrl;
