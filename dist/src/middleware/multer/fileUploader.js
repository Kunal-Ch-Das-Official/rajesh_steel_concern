"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileFilter = void 0;
const multer_1 = __importDefault(require("multer"));
// Configure memory storage
const storage = multer_1.default.memoryStorage();
// Define file filter for specific file types (e.g., images and PDF)
const fileFilter = (req, file, cb // Use FileFilterCallback directly
) => {
    const validMimeTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/avif",
        "image/gif",
        "image/webp",
        "image/svg+xml",
        "image/heic",
        "image/heif",
        "image/jpeg",
        "image/bmp",
        "image/tiff",
        "image/vnd.ms-photo",
        "application/pdf",
        "application/postscript",
        "image/vnd.adobe.photoshop",
        "image/x-xcf",
        "image/x-icon",
        "image/vnd.microsoft.icon",
        "image/x-tga",
        "image/x-dds",
        "image/x-exr",
        "image/vnd.radiance",
        "image/x-pcx",
        "image/x-ilbm",
        "image/x-pict",
    ];
    if (validMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new Error("Invalid file type. Only JPEG, PNG, GIF, WEBP, SVG, AVIF, and PDF files are allowed."));
    }
};
exports.fileFilter = fileFilter;
// Create multer instance with memory storage and file filter
const fileUploader = (0, multer_1.default)({
    storage,
    fileFilter: exports.fileFilter,
    limits: {
        files: 25, // max 25 files
        fileSize: 25 * 1024 * 1024, // max file size 25MB
    },
});
// Export the multer uploader
exports.default = fileUploader;
