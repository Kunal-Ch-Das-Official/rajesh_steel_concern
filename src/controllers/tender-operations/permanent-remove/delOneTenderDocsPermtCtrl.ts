import { Request, Response } from "express";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import { CloudUploadResult } from "../../../types/prisma-extend/TypePrismaExtend";
import cloudDestroyer from "../../../helper/asset-handler/cloudDestroyer";

const delOneTenderDocsPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { docs_id }:{docs_id?: string} = req.params;

  if (!docs_id) {
    return unprocessableRes(
      res,
      "Documents unique id is missing, Can't perform without id"
    );
  } else {
    const isDocsExist = await prisma.tender_documents.findUnique({
      where: {
        id: docs_id,
      },
      include: { othersQuote: true },
    });

    if (isDocsExist && isDocsExist.isRemoved !== true) {
      return badRequestRes(
        res,
        "Requested documents was not removed from portal, this task can't be proceed"
      );
    } else {
      const pdfDocs = isDocsExist?.tenderFile as CloudUploadResult;

      pdfDocs &&
        (await cloudDestroyer(pdfDocs.publicId).catch((err) => {
          console.log(`Cloud docs was'nt removed due to ${err.message}`);
        }));

      // permanently delete the record from DB
      await prisma.tender_documents.delete({
        where: {
          id: docs_id,
        },
        include: { othersQuote: true },
      });

      return <any>(
        res
          .status(200)
          .json({ message: "Requested documents permanently removed" })
      );
    }
  }
};

export default delOneTenderDocsPermtCtrl;
