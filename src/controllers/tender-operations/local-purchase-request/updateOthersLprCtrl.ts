import { Request, Response } from "express";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

const updateOthersLprCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { lprId } = req.query;
  const {
    companyName,
    place,
    zone,
    quotation,
  }: {
    companyName: string;
    place: string;
    zone: string;
    quotation: string;
  } = req.body;

  // Ensure lprId is a string
  const lprIdStr = Array.isArray(lprId) ? lprId[0] : lprId;
  if (typeof lprIdStr !== "string") {
    return notFoundRes(res, "Invalid lprId provided.");
  }

  const fetchPrevOthersLPR = await prisma.others_tender_quotation.findUnique({
    where: {
      id: lprIdStr,
    },
  });

  if (!fetchPrevOthersLPR) {
    return notFoundRes(res, "Requested costing record does not exist.");
  } else {
    const newCompanyName = !companyName
      ? fetchPrevOthersLPR.companyName
      : companyName;
    const newPlace = !place ? fetchPrevOthersLPR.place : place;
    const newZone = !zone ? fetchPrevOthersLPR.zone : zone;
    const newQuotation = !quotation ? fetchPrevOthersLPR.quotation : quotation;

    const updateRequestedLPR = await prisma.others_tender_quotation.update({
      where: {
        id: lprIdStr,
      },
      data: {
        companyName: newCompanyName,
        place: newPlace,
        zone: newZone,
        quotation: newQuotation,
        updatedAt: new Date(),
      },
    });

    if (!updateRequestedLPR) {
      return notImplementedError(
        res,
        "Unable to update requested resources due to some internal server error. Please try again later."
      );
    } else {
      return successRes(
        res,
        "Requested resources has been successfully updated."
      );
    }
  }
};

export default updateOthersLprCtrl;
