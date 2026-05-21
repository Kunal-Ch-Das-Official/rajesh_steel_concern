import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";

const getAllRegisteredUserCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const whereClause = {
      isRemoved: false,
    };

    const [users, total] = await Promise.all([
      prisma.users_data.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          userName: true,
          fullName: true,
          emailId: true,
          isEmailVerified: true,
          avatar: true,
          phoneNumber: true,
          phoneVerified: true,
          role: true,
          address: true,
          pinCode: true,
          city: true,
          state: true,
          country: true,
          createdAt: true,
          updatedAt: true,
          isRemoved: true,
          isActive: true,
          directorResponse: true,
        },
      }),
      prisma.users_data.count({
        where: whereClause,
      }),
    ]);

    res.status(200).json({
      data: users,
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
      (error as Error).message || "Error getting all registered users"
    );
  }
};

export default getAllRegisteredUserCtrl;
