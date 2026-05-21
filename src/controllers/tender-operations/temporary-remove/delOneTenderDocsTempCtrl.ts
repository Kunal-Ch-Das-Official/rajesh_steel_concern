import { Request, Response } from "express";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const delOneTenderDocsTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { docsId }: {docsId?: string} = req.params;

  if (!docsId) {
    return badRequestRes(
      res,
      "Document Id is missing, please provide document id to continue."
    );
  } else {
    const isDocumentExist = await prisma.tender_documents.findUnique({
      where: {
        id: docsId,
      },
    });

    if (!isDocumentExist) {
      return notFoundRes(
        res,
        "Request document was not found, or something went wrong."
      );
    } else {
      const changeStatus = await prisma.tender_documents.update({
        where: {
          id: docsId,
        },
        data: {
          isRemoved: true,
        },
      });

      if (!changeStatus) {
        return notImplementedError(
          res,
          "Unable to remove requested document due to some internal server error."
        );
      } else {
        return successRes(
          res,
          "Requested document has been removed successfully."
        );
      }
    }
  }
};

export default delOneTenderDocsTempCtrl;
