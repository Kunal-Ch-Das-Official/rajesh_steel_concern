"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const streamifier_1 = __importDefault(require("streamifier"));
const sharp_1 = __importDefault(require("sharp"));
const cloudinaryConfig_1 = __importDefault(require("../../config/cloudinaryConfig"));
const cloudUploader = async (entireFile, folderName) => {
    let fileBuffer = entireFile.buffer;
    const isImage = entireFile.mimetype.startsWith("image/");
    const resourceType = isImage ? "image" : "auto";
    // Convert supported image formats to WebP
    if ([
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
    ].includes(entireFile.mimetype)) {
        fileBuffer = await (0, sharp_1.default)(entireFile.buffer)
            .webp({ quality: 90 })
            .toBuffer();
    }
    try {
        return await new Promise((resolve, reject) => {
            const uploadStream = cloudinaryConfig_1.default.uploader.upload_stream({
                folder: folderName,
                resource_type: resourceType, // ✅ image or raw
                format: isImage ? "webp" : undefined, // Optional: only for images
                timeout: 240000,
            }, (error, result) => {
                console.log(error, "error");
                if (error) {
                    reject(error);
                }
                else if ((result === null || result === void 0 ? void 0 : result.secure_url) && result.public_id) {
                    resolve({
                        accessUrl: result.secure_url,
                        publicId: result.public_id,
                    });
                }
                else {
                    reject(new Error("Upload result is undefined or missing properties."));
                }
            });
            streamifier_1.default.createReadStream(fileBuffer).pipe(uploadStream);
        });
    }
    catch (error) {
        console.log("error", error);
        console.error({
            status: 500,
            issue: "Cloudinary uploader error!",
            issueOrigin: "CloudinaryUploader.uploadSingle",
            message: error.message,
        });
        return null;
    }
};
exports.default = cloudUploader;
