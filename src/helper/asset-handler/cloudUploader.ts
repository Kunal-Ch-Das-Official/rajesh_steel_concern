import streamifier from "streamifier";
import { UploadApiResponse } from "cloudinary";
import sharp from "sharp";
import { TypeFile, UploadResult } from "../../types/type-files/TypeFiles";
import cloudinaryConfig from "../../config/cloudinaryConfig";

const cloudUploader = async (
  entireFile: TypeFile,
  folderName: string
): Promise<UploadResult | null> => {
  let fileBuffer: Buffer = entireFile.buffer;
  const isImage = entireFile.mimetype.startsWith("image/");
  const resourceType = isImage ? "image" : "auto";

  // Convert supported image formats to WebP
  if (
    [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
      "image/heic",
      "image/heif",
      "image/bmp",
      "image/tiff",
      "image/x-tga",
      "image/x-dds",
      "image/x-pcx",
    ].includes(entireFile.mimetype)
  ) {
    fileBuffer = await sharp(entireFile.buffer)
      .webp({ quality: 90 })
      .toBuffer();
  }

  try {
    return await new Promise<UploadResult>((resolve, reject) => {
      const uploadStream = cloudinaryConfig.uploader.upload_stream(
        {
          folder: folderName,
          resource_type: resourceType, // ✅ image or raw
          format: isImage ? "webp" : undefined, // Optional: only for images
          timeout: 240000,
        },
        (error: unknown, result: UploadApiResponse | undefined) => {
        console.log(error, "error")
          if (error) {
            reject(error);
          } else if (result?.secure_url && result.public_id) {
            resolve({
              accessUrl: result.secure_url,
              publicId: result.public_id,
            });
          } else {
            reject(
              new Error("Upload result is undefined or missing properties.")
            );
          }
        }
      );

      streamifier.createReadStream(fileBuffer).pipe(uploadStream);
    });
  } catch (error) {
    console.log("error", error)
    console.error({
      status: 500,
      issue: "Cloudinary uploader error!",
      issueOrigin: "CloudinaryUploader.uploadSingle",
      message: (error as Error).message,
    });

    return null;
  }
};

export default cloudUploader;
