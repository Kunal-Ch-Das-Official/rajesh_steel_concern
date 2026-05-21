import { Request, Response } from "express";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const getUsersCtrl = async (req: Request, res: Response): Promise<void> => {
  const { userId }:{userId?: string} = req.params;

  try {
    // const findUserById = await prisma.users_data.findUnique({
    //   where: {
    //     id: userId,
    //   },
    //   select: {
    //     id: true,
    //     userName: true,
    //     fullName: true,
    //     emailId: true,
    //     isEmailVerified: true,
    //     avatar: true,
    //     phoneNumber: true,
    //     phoneVerified: true,
    //     role: true,
    //     address: true,
    //     pinCode: true,
    //     city: true,
    //     state: true,
    //     country: true,
    //     createdAt: true,
    //     updatedAt: true,
    //     costings: true,
    //     approvalDecisions: true,
    //     vendorProdRef: true,
    //     notifications: true
    //   },
    // });
    const findUserById = await prisma.users_data.findUnique({
      where: { id: userId },
      include: {
        approvalDecisions: {
          orderBy: { createdAt: "desc" },
          include: {
            doneBy: true,
          },
        },
        notifications: {
          orderBy: { createdAt: "desc" },
        },
        vendorProdRef: true,
        costings: true,
      },
    });

    if (!findUserById) {
      return notFoundRes(
        res,
        "Requested user with given credentials not found, or something went wrong"
      );
    } else {
      return <any>res.status(200).json(findUserById);
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message || "Error getting requested user"
    );
  }
};

export default getUsersCtrl;
