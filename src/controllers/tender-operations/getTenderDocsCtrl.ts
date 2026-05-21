import { Request, Response } from "express";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../utils/responses/server-error/internalServerError";

const getTenderDocsCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const {
    document_id,
  }: {
    document_id?: string | null;
  } = req.params;

  try {
    if (document_id) {
      const getReqDocs = await prisma.tender_documents.findUnique({
        where: {
          id: document_id,
        },
        include: {
          othersQuote: {
            where: {
              isRemoved: false,
            },
          },
          consignee: {
            where: {
              isRemoved: false,
            },
          },
          costings: {
            where: {
              isRemoved: false,
            },
            include: {
              approvalDecision: true,
            },
          },
        },
      });

      if (!getReqDocs) {
        return notFoundRes(
          res,
          "Requested document was not found. Please try again later.",
        );
      } else {
        if (getReqDocs.isRemoved === true) {
          return notFoundRes(
            res,
            "Requested document has been removed. from this portal.",
          );
        } else {
          return <any>res.status(200).json(getReqDocs);
        }
      }
    } else {
      const findAllTenderFile = await prisma.tender_documents.findMany({
        include: {
          costings: true,
          purchaseOrder: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });
      // Filter out removed data
      const filterOutdata =
        findAllTenderFile &&
        findAllTenderFile.filter((docs) => {
          return docs.isRemoved === false;
        });

      return <any>res.status(200).json(filterOutdata);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Unable to fetch requested data due to some internal server error. Please try again later.",
    );
  }
};

export default getTenderDocsCtrl;
