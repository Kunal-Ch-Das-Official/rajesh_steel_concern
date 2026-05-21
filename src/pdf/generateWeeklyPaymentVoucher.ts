import { chromium } from "playwright";
import path from "path";
import ejs from "ejs";

export interface TypeCreationProps {
  voucherNo: string;
  labourId: string;
  labourName: string;
  phoneNumber: string;
  dailyWage: number;
  soapCost: number;
  totalWorkingHours: number;
  totalWorkedDays: number;
  startDate: Date | string;
  endDate: Date | string;
  totalAmount: number;
  totalAmountInWord: string;
  tableContent: {
    workDate: string;
    workingDay: string;
    overtimeHours: number;
    dailyWorkingHours: number;
    dailyWage: number;
    foodAllowence: number;
  }[];
  metaOptions: {
    logoUrl: string;
    authorizedSignUrl: string;
    companyName: string;
  };
}

export interface TypeGeneratedFile {
  fieldname: "file";
  originalname: string;
  encoding: "7bit";
  mimetype: "application/pdf";
  buffer: Buffer;
  size: number;
}

const generateWeeklyPaymentVoucher = async (
  props: TypeCreationProps,
): Promise<TypeGeneratedFile> => {
  let browser;

  try {
    /** ----------- RENDER HTML ----------- */

    const html = await ejs.renderFile(
      path.join(__dirname, "templates", "labour-voucher.html"),
      props,
    );

    /** ----------- PLAYWRIGHT ----------- */

    browser = await chromium.launch({
      headless: true,
      // DO NOT set executablePath unless you are pointing to /app/pw-browsers/...
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    const pdfBuffer = await page.pdf({
      format: "A5", // ✅ Correct paper size
      printBackground: true,
      margin: {
        top: "15mm",
        bottom: "15mm",
        left: "12mm",
        right: "12mm",
      },
    });

    /** ----------- RETURN FILE ----------- */

    return {
      fieldname: "file",
      originalname: `labour-payment-voucher-${props.voucherNo}.pdf`,
      encoding: "7bit",
      mimetype: "application/pdf",
      buffer: pdfBuffer,
      size: pdfBuffer.length,
    };
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

export default generateWeeklyPaymentVoucher;
