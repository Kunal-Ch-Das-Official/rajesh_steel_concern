import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";

const getAllLabourPaymentRecordCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { labourId }: { labourId?: string } = req.params;

  // 1. Pagination Params
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 10, 50);
  const skip = (page - 1) * limit;

  // 2. Date Filter Params (from the Range Picker)
  const { startDate, endDate } = req.query;

  try {
    // Construct dynamic where clause
    const whereClause: any = {
      labourId,
      isRemoved: false,
    };

    // If a date range is provided, filter by the creation date or payment period
    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    }

    // 3. Concurrent Fetch (Data + Count)
    const [records, total] = await Promise.all([
      prisma.generate_weekly_payment.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.generate_weekly_payment.count({
        where: whereClause,
      }),
    ]);

    // 4. Structured Response
    res.status(200).json({
      success: true,
      data: records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    internalServerError(
      res,
      (error as Error).message ||
        "Unable to fetch labour data due to internal server error.",
    );
  }
};

export default getAllLabourPaymentRecordCtrl;
