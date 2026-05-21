import { Request, Response } from "express";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import cloudDestroyer from "../../helper/asset-handler/cloudDestroyer";
import { UploadResult } from "../../types/type-files/TypeFiles";
import cloudUploader from "../../helper/asset-handler/cloudUploader";
import margePdfHandler from "../../helper/marge-pdf-handler/margePdfHandler";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import successRes from "../../utils/responses/success-res/successRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import unprocessableRes from "../../utils/responses/client-error/unprocessableRes";

const tenderUpdateDocsCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { docs_id }: { docs_id?: string } = req.params;
  const {
    requiredItemDescription,
    tenderNo,
    tenderDate,
  }: {
    requiredItemDescription?: string;
    tenderNo?: string;
    tenderDate?: Date | string;
  } = req.body;
  const files = req.files as Express.Multer.File[] | undefined;

  try {
    // ✅ Check if document exists
    const existingDoc = await prisma.tender_documents.findUnique({
      where: { id: docs_id },
      include: { costings: true },
    });

    if (!existingDoc) {
      return notFoundRes(res, "Requested document does not exist.");
    }

    if (existingDoc.costings[0].isApproved === true)
      return unprocessableRes(
        res,
        "Requested item can't be edit or change, It has been approved by directors",
      );

    let uploadRes: UploadResult | null = null;

    // ✅ Determine new item name
    const newItemName = requiredItemDescription || existingDoc.itemName;
    const newTenderNo = tenderNo || existingDoc.tenderNo;
    const newTenderDate = tenderDate || existingDoc.tenderDate;

    // ✅ Determine if file(s) provided
    if (files && files.length > 0) {
      // Destroy previous uploaded file
      const prevTenderFile = existingDoc.tenderFile as unknown as UploadResult;
      if (prevTenderFile?.publicId) {
        await cloudDestroyer(prevTenderFile.publicId);
      }

      if (files.length === 1) {
        // 🔹 Single File Upload
        uploadRes = await cloudUploader(files[0], "tender-documents").catch(
          (err: unknown) => {
            console.error(
              "Error uploading single file:",
              (err as Error).message,
            );
            return null;
          },
        );
      } else if (files.length > 1) {
        // 🔹 Merge Multiple PDFs before uploading
        const mergedFile = await margePdfHandler(files);
        if (mergedFile) {
          uploadRes = await cloudUploader(mergedFile, "tender-documents").catch(
            (err: unknown) => {
              console.error(
                "Error uploading merged file:",
                (err as Error).message,
              );
              return null;
            },
          );
        } else {
          console.error("Failed to merge files — skipping upload.");
        }
      }
    }

    // ✅ Update the document in Prisma
    // Build update payload conditionally to avoid assigning `null` into JSON field
    const updateData: Record<string, unknown> = {
      itemName: newItemName,
      tenderNo: newTenderNo,
      tenderDate: newTenderDate,
    };
    if (uploadRes !== null) {
      updateData.tenderFile = uploadRes;
      updateData.updatedAt = new Date();
    }

    const updatedDoc = await prisma.tender_documents.update({
      where: { id: docs_id },
      data: updateData,
    });

    if (!updatedDoc) {
      return notImplementedError(
        res,
        "Unable to update due to some technical error, Please try again later.",
      );
    }
    // ✅ Send success response
    successRes(res, "Tender document updated successfully.");
  } catch (error: unknown) {
    console.error("Error updating tender document:", error);
    internalServerError(
      res,
      (error as Error).message ||
        "Internal server error while updating tender document.",
    );
  }
};

export default tenderUpdateDocsCtrl;
