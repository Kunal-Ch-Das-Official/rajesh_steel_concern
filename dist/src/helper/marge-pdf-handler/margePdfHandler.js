"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pdf_lib_1 = require("pdf-lib");
const mergePdfHandler = async (requiredFiles) => {
    try {
        if (!(requiredFiles === null || requiredFiles === void 0 ? void 0 : requiredFiles.length)) {
            console.error("No files provided for PDF merge.");
            return null;
        }
        const mergedPdf = await pdf_lib_1.PDFDocument.create();
        for (const file of requiredFiles) {
            try {
                // ✅ Validate mimetype
                if (file.mimetype !== "application/pdf") {
                    console.warn(`Skipping non-PDF file: ${file.originalname}`);
                    continue;
                }
                // ✅ Validate buffer
                if (!file.buffer || !file.buffer.length) {
                    console.warn(`Empty PDF buffer: ${file.originalname}`);
                    continue;
                }
                // ✅ Load PDF safely (handles encrypted PDFs)
                const pdf = await pdf_lib_1.PDFDocument.load(file.buffer, {
                    ignoreEncryption: true,
                });
                const pageIndices = pdf.getPageIndices();
                if (!pageIndices.length) {
                    console.warn(`No pages found in PDF: ${file.originalname}`);
                    continue;
                }
                const copiedPages = await mergedPdf.copyPages(pdf, pageIndices);
                copiedPages.forEach((page) => mergedPdf.addPage(page));
            }
            catch (fileError) {
                console.error(`Failed to process PDF: ${file.originalname}`, fileError);
                // ✅ Continue merging remaining PDFs
                continue;
            }
        }
        // ✅ Ensure at least one page exists
        if (mergedPdf.getPageCount() === 0) {
            console.error("No valid PDF pages found to merge.");
            return null;
        }
        const mergedPdfBytes = await mergedPdf.save();
        const uniqueId = crypto.randomUUID();
        const mergedPdfFile = {
            fieldname: `drawing_and_lpr_document_${uniqueId}`,
            originalname: `drawing_and_lpr_document_${uniqueId}.pdf`,
            encoding: "7bit",
            mimetype: "application/pdf",
            buffer: Buffer.from(mergedPdfBytes),
            size: mergedPdfBytes.length,
        };
        return mergedPdfFile;
    }
    catch (error) {
        console.error("PDF merge failed:", error);
        return null;
    }
};
exports.default = mergePdfHandler;
