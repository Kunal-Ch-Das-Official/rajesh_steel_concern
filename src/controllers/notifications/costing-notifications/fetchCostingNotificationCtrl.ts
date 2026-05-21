import { Request, Response } from "express";
import prisma from "../../../prisma";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import unauthorizedRes from "../../../utils/responses/client-error/unauthorizedRes";

const fetchCostingNotificationCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const currentUser = req.currentUser;

  if (!currentUser) {
    return unauthorizedRes(
      res,
      "Requested user is not authorized. Please login."
    );
  }

  try {
    const notifications = await prisma.user_notification.findMany({
      where: {
        userId: currentUser.id,
      },
      include: {
        notification: {
          select: {
            id: true,
            title: true,
            message: true,
            type: true,
            entityType: true,
            entityId: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json(notifications);
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message || "Internal server error."
    );
  }
};

export default fetchCostingNotificationCtrl;
