import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import successRes from "../../../utils/responses/success-res/successRes";
import cloudUploader from "../../../helper/asset-handler/cloudUploader";

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg"];

const uploadInspectionDocumentCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { inspectionProcessId }: { inspectionProcessId?: string } =
      req.params;
    const files = req.files as Express.Multer.File[] | undefined;
    const documentNames = req.body.documentNames;

    if (!inspectionProcessId) {
      return badRequestRes(res, "inspectionProcessId is required");
    }

    if (!files || files.length === 0) {
      return badRequestRes(res, "No files uploaded");
    }

    // ✅ Check process exists
    const process = await prisma.inspection_process.findUnique({
      where: { id: inspectionProcessId },
    });

    if (!process) {
      return unprocessableRes(res, "Inspection process does not exist.");
    }

    // ✅ Validate files
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        return badRequestRes(
          res,
          `File ${file.originalname} exceeds 20MB limit.`,
        );
      }

      if (!ALLOWED_TYPES.includes(file.mimetype)) {
        return badRequestRes(
          res,
          `Invalid file type for ${file.originalname}.`,
        );
      }
    }

    // ✅ Upload files
    const uploads = await Promise.allSettled(
      files.map((file) => cloudUploader(file, "inspection-requirement")),
    );

    const uploadedDocs = uploads
      .map((res, index) => {
        if (res.status === "fulfilled" && res.value) {
          return {
            documentName: Array.isArray(documentNames)
              ? documentNames[index]
              : documentNames || files[index].originalname,
            accessUrl: res.value.accessUrl,
            publicId: res.value.publicId,
            inspectionProcessId,
          };
        }
        return null;
      })
      .filter(Boolean) as {
      documentName: string;
      accessUrl: string;
      publicId: string;
      inspectionProcessId: string;
    }[];

    // ✅ Save into DB (create many records)
    await prisma.inspection_documents.createMany({
      data: uploadedDocs,
    });

    return successRes(res, "Documents uploaded successfully");
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again or contact support.",
    );
  }
};

export default uploadInspectionDocumentCtrl;
