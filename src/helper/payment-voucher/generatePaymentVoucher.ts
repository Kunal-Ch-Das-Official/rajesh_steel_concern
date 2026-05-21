// generateVoucherPdf.ts
import PDFDocument from "pdfkit";
import { PassThrough } from "stream";
import fs from "fs";
import path from "path";
import https from "https";
import http from "http";
import { URL } from "url";

export type VoucherData = {
  voucherNo: number | string;
  labourId: string;
  labourName: string;
  phoneNumber: string;
  dailyWage: number;
  totalWorkingHours?: number;
  totalWorkedDays?: number; // <-- added
  startDate?: Date | string;
  endDate?: Date | string;
  totalAmount: number;
  totalAmountInWord: string;
};

export type GeneratedFile = {
  fieldname: "file";
  originalname: string;
  encoding: "7bit";
  mimetype: "application/pdf";
  buffer: Buffer;
  size: number;
};

async function fetchRemoteImage(
  urlStr: string,
  timeout = 8000
): Promise<Buffer | null> {
  if (!urlStr) return null;
  try {
    const url = new URL(urlStr);
    const client = url.protocol === "http:" ? http : https;

    return await new Promise<Buffer | null>((resolve) => {
      const req = client.get(url, (res) => {
        const { statusCode } = res;
        if (!statusCode || statusCode >= 400) {
          res.resume();
          return resolve(null);
        }
        const data: Uint8Array[] = [];
        res.on("data", (chunk) => data.push(chunk));
        res.on("end", () => resolve(Buffer.concat(data)));
      });
      req.on("error", () => resolve(null));
      req.setTimeout(timeout, () => {
        req.destroy();
        resolve(null);
      });
    });
  } catch {
    return null;
  }
}

/**
 * Generate a bank-check style single-page payment voucher PDF using PDFKit.
 *
 * opts:
 * - logoUrl?: string       // Cloudinary/external URL to logo
 * - authorizedSignUrl?: string // Cloudinary/external URL to signature image
 * - fontPath?: string      // optional TTF that supports rupee glyph
 * - companyName?: string
 * - companyAddress?: string
 * - contactPerson?: string
 * - contactPhone?: string
 * - fileName?: string
 */
export async function generateVoucherPdf(
  data: VoucherData,
  opts?: {
    logoUrl?: string;
    authorizedSignUrl?: string;
    fontPath?: string;
    companyName?: string;
    companyAddress?: string;
    contactPerson?: string;
    contactPhone?: string;
    fileName?: string;
  }
): Promise<GeneratedFile> {
  // --- defaults ---
  const companyName = opts?.companyName ?? "Rajesh Steel Concern";
  const companyAddress =
    opts?.companyAddress ??
    "Office: 182/1/1/1, Belilious Road, Howrah 711101 West Bengal. India.";
  const contactPerson = opts?.contactPerson ?? "Mr. Raju Jaiswal";
  const contactPhone = opts?.contactPhone ?? "+91-9330038509 / +91-9433088340";
  const logoUrl = opts?.logoUrl ?? null;
  const authorizedSignUrl = opts?.authorizedSignUrl ?? null;
  const fileName =
    opts?.fileName ??
    `voucher-${String(data.labourName || "labour")
      .trim()
      .toLocaleLowerCase()}-${data.voucherNo}.pdf`;
  const fontPath = opts?.fontPath ? path.resolve(opts.fontPath) : null;

  // --- helpers ---
  const formatDate = (d?: Date | string) => {
    if (!d) return "";
    const dt = typeof d === "string" ? new Date(d) : d;
    if (Number.isNaN(dt.getTime())) return String(d);
    return dt.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const rupeeFormat = (n: number) =>
    n.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // fetch external images concurrently (logo + sign)
  const [logoBuffer, signBuffer] = await Promise.all([
    logoUrl ? fetchRemoteImage(logoUrl) : Promise.resolve<Buffer | null>(null),
    authorizedSignUrl
      ? fetchRemoteImage(authorizedSignUrl)
      : Promise.resolve<Buffer | null>(null),
  ]);

  // PDF setup - A5
  const doc = new PDFDocument({ size: "A5", margin: 18, autoFirstPage: false });

  // register font if provided (for rupee glyph support)
  const baseFontName = "BaseFont";
  if (fontPath && fs.existsSync(fontPath)) {
    try {
      doc.registerFont(baseFontName, fontPath);
    } catch {
      // ignore and fallback to built-in fonts
    }
  }

  const stream = new PassThrough();
  const chunks: Buffer[] = [];
  stream.on("data", (c: Buffer) => chunks.push(c));
  const endPromise = new Promise<Buffer>((resolve, reject) => {
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", reject);
  });

  doc.pipe(stream);
  doc.addPage({ size: "A5", margin: 18 });

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;

  // Colors - blue accent instead of green, cleaned hex
  const lightGreenBg = "#EDFFC3"; // page background light green
  const gridLine = "#97e4f5ff"; // faint grid lines #E3EFD8
  const accentBlue = "#003B93"; // headings / bold texts -> blue
  const black = "#000000";
  const white = "#FFFFFF";

  // Fill whole page background with light green
  doc.save();
  doc.rect(0, 0, pageWidth, pageHeight).fill(lightGreenBg);
  doc.restore();

  // Draw subtle grid / net for bank-check style (smaller grid spacing for A5)
  doc.save();
  doc.lineWidth(0.35).strokeColor(gridLine);
  const gridSpacing = 14;
  for (let y = gridSpacing; y < pageHeight; y += gridSpacing) {
    doc.moveTo(0, y).lineTo(pageWidth, y).stroke();
  }
  for (let x = gridSpacing; x < pageWidth; x += gridSpacing) {
    doc.moveTo(x, 0).lineTo(x, pageHeight).stroke();
  }
  doc.restore();

  // panel area (white rounded rect centered)
  const horizontalMargin = 24; // smaller margins on A5
  const panelWidth = pageWidth - horizontalMargin * 2;
  const panelHeight = pageHeight - 72; // leave room for margins & signature
  const panelLeft = (pageWidth - panelWidth) / 2;
  const panelTop = (pageHeight - panelHeight) / 2;

  doc.save();
  doc.roundedRect(panelLeft, panelTop, panelWidth, panelHeight, 6).fill(white);
  doc.restore();

  // set font
  if (fontPath && fs.existsSync(fontPath)) {
    doc.font(baseFontName);
  } else {
    doc.font("Helvetica");
  }

  const padding = 14;
  const contentX = panelLeft + padding;
  const contentWidth = panelWidth - padding * 2;
  let cursorY = panelTop + padding;

  // Header: logo (external) + company info + voucher box
  const logoBoxSize = 48; // smaller logo for A5
  if (logoBuffer) {
    try {
      doc.image(logoBuffer, contentX, cursorY, {
        width: logoBoxSize,
        height: logoBoxSize - 8,
      });
    } catch {
      // ignore on failure
    }
  } else {
    doc
      .rect(contentX, cursorY, logoBoxSize, logoBoxSize)
      .lineWidth(0.5)
      .strokeColor("#CCCCCC")
      .stroke();
  }

  const companyX = contentX + logoBoxSize + 10;
  const companyColWidth = contentWidth - logoBoxSize - 120; // leave less space for voucher box on right

  doc
    .fontSize(14)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text(companyName, companyX, cursorY, {
      width: companyColWidth,
    });

  doc
    .moveDown(0.2)
    .fontSize(8)
    .fillColor(black)
    .font("Helvetica")
    .text(companyAddress, companyX, cursorY + 18, {
      width: companyColWidth,
    });

  // Voucher box on right - smaller for A5
  const voucherBoxWidth = 110;
  const voucherBoxX = panelLeft + panelWidth - padding - voucherBoxWidth;
  const voucherBoxY = cursorY;

  doc
    .roundedRect(voucherBoxX, voucherBoxY, voucherBoxWidth, 46, 6)
    .lineWidth(0.8)
    .strokeColor(accentBlue)
    .stroke();
  doc
    .fontSize(8)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text("VOUCHER NO.", voucherBoxX + 8, voucherBoxY + 6);

  const voucherNoStr = String(data.voucherNo ?? "");
  let vFont = 12;
  doc.font("Helvetica-Bold");
  while (vFont > 7) {
    doc.fontSize(vFont);
    const w = doc.widthOfString(voucherNoStr);
    if (w <= voucherBoxWidth - 14) break;
    vFont -= 1;
  }
  doc
    .fillColor(black)
    .fontSize(vFont)
    .text(voucherNoStr, voucherBoxX + 8, voucherBoxY + 20, {
      width: voucherBoxWidth - 14,
      align: "left",
    });

  // Move cursor below header
  cursorY += logoBoxSize + 10;

  // Recipient / Labour details
  const leftColX = contentX;
  const rightColX = contentX + Math.floor(contentWidth / 2) + 8;
  const labelGapY = 16;

  doc
    .fontSize(9)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text("Pay To", leftColX, cursorY);
  doc
    .fontSize(10)
    .fillColor(black)
    .font("Helvetica")
    .text(data.labourName, leftColX + 52, cursorY, {
      width: contentWidth / 2 - 52,
    });

  const labourIdY = cursorY + labelGapY;
  doc
    .fontSize(8)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text("Labour ID:", leftColX, labourIdY);
  doc
    .fontSize(7.5)
    .fillColor(black)
    .font("Helvetica")
    .text(data.labourId, leftColX + 52, labourIdY, {
      width: contentWidth / 2 - 60,
      ellipsis: true,
    });

  // Phone (with 10px padding on top)
  const phoneY = labourIdY + labelGapY + 10; // added 10px padding as requested
  doc
    .fontSize(8)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text("Phone:", leftColX, phoneY);
  doc
    .fontSize(8)
    .fillColor(black)
    .font("Helvetica")
    .text(data.phoneNumber, leftColX + 52, phoneY);

  // Right column: Period, Daily Wage & Total Hrs
  doc
    .fontSize(8)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text("Period:", rightColX, cursorY);
  doc
    .fontSize(8)
    .fillColor(black)
    .font("Helvetica")
    .text(
      `${formatDate(data.startDate)}${data.endDate ? " - " + formatDate(data.endDate) : ""}`,
      rightColX + 48,
      cursorY,
      { width: contentWidth / 2 - 48 }
    );

  // Daily Wage (new) - placed under Period
  const dailyY = cursorY + labelGapY;
  const useRupeeGlyph = !!(fontPath && fs.existsSync(fontPath));
  const rupeePrefix = useRupeeGlyph ? "₹" : "Rs.";
  doc
    .fontSize(8)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text("Daily Wage:", rightColX, dailyY);
  doc
    .fontSize(8)
    .fillColor(black)
    .font("Helvetica")
    .text(
      `${rupeePrefix} ${rupeeFormat(data.dailyWage)}`,
      rightColX + 48,
      dailyY
    );

  if (typeof data.totalWorkingHours !== "undefined") {
    const totalHrsY = dailyY + labelGapY;
    doc
      .fontSize(8)
      .fillColor(accentBlue)
      .font("Helvetica-Bold")
      .text("Total Hrs:", rightColX, totalHrsY);
    doc
      .fontSize(8)
      .fillColor(black)
      .font("Helvetica")
      .text(String(data.totalWorkingHours), rightColX + 48, totalHrsY);

    // --- NEW: Total Worked Days below Total Hrs ---
    if (typeof data.totalWorkedDays !== "undefined") {
      const totalDaysY = totalHrsY + labelGapY;
      doc
        .fontSize(8)
        .fillColor(accentBlue)
        .font("Helvetica-Bold")
        .text("Total Days:", rightColX, totalDaysY);
      doc
        .fontSize(8)
        .fillColor(black)
        .font("Helvetica")
        .text(String(data.totalWorkedDays), rightColX + 48, totalDaysY);
    }
  }

  cursorY = phoneY + 28;

  // Amount summary box (only Total and Amount in words) - scaled for A5
  const boxLeft = contentX;
  const boxWidth = contentWidth;
  const boxTop = cursorY;
  const boxHeight = Math.max(
    110,
    Math.min(150, panelTop + panelHeight - boxTop - 60)
  ); // ensure fits

  doc
    .roundedRect(boxLeft, boxTop, boxWidth, boxHeight, 6)
    .lineWidth(0.6)
    .strokeColor("#DDDDDD")
    .stroke();

  const totalLabelY = boxTop + 10;
  doc
    .fontSize(9)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text("Total Amount", boxLeft + 10, totalLabelY);

  const totalAmountStr = `${rupeePrefix} ${rupeeFormat(data.totalAmount)}`;

  doc
    .fontSize(14)
    .fillColor(black)
    .font("Helvetica-Bold")
    .text(totalAmountStr, boxLeft + 10, totalLabelY + 18, {
      width: boxWidth - 20,
      align: "right",
    });

  // Amount in words - larger font requested (10) but on A5 keep it balanced
  const wordsY = totalLabelY + 48;
  doc
    .fontSize(9)
    .fillColor(accentBlue)
    .font("Helvetica-Bold")
    .text("Amount (in words):", boxLeft + 10, wordsY);

  const wordsBoxX = boxLeft + 10;
  const wordsBoxWidth = boxWidth - 20;
  const wordsTopTextY = wordsY + 16;

  // larger font for words (10) but on A5 keep it balanced
  doc
    .fontSize(10)
    .fillColor(black)
    .font("Helvetica")
    .text(
      data.totalAmountInWord || `${data.totalAmount} only`,
      wordsBoxX,
      wordsTopTextY,
      {
        width: wordsBoxWidth,
        align: "left",
        ellipsis: true,
        height: boxHeight - 56,
      }
    );

  // place signature just below the amount box (not too bottom)
  const usedBottomY = boxTop + boxHeight;
  let sigY = usedBottomY + 12;
  // place signature within panel right side but ensure it doesn't go beyond panel bottom
  const sigWidth = 110;
  const sigX = panelLeft + panelWidth - padding - sigWidth;

  if (signBuffer) {
    try {
      // keep signature height small for A5
      doc.image(signBuffer, sigX, sigY - 4, { width: sigWidth });
    } catch {
      doc
        .moveTo(sigX, sigY + 32)
        .lineTo(sigX + sigWidth, sigY + 32)
        .strokeColor(black)
        .lineWidth(0.8)
        .stroke();
    }
  } else {
    doc
      .moveTo(sigX, sigY + 32)
      .lineTo(sigX + sigWidth, sigY + 32)
      .strokeColor(black)
      .lineWidth(0.8)
      .stroke();
  }

  // Company contact info left bottom inside panel (keep above bottom edge)
  const contactX = panelLeft + padding;
  const contactY = panelTop + panelHeight - padding - 26;
  doc
    .fontSize(8)
    .fillColor(black)
    .font("Helvetica")
    .text(contactPerson, contactX, contactY);
  doc
    .fontSize(8)
    .fillColor(black)
    .font("Helvetica")
    .text(contactPhone, contactX, contactY + 10);

  // finalize
  doc.end();

  const buffer = await endPromise;

  const result: GeneratedFile = {
    fieldname: "file",
    originalname: fileName,
    encoding: "7bit",
    mimetype: "application/pdf",
    buffer,
    size: buffer.length,
  };

  return result;
}
