import prisma from "../../prisma";
import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import unauthorizedRes from "../../utils/responses/client-error/unauthorizedRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import successRes from "../../utils/responses/success-res/successRes";

const savePushSubscriptionCtrl = async (req: Request, res: Response) => {
  const currentUser = req.currentUser;
  const { endpoint, keys } = req.body;

  try {
    if (!currentUser) {
      return unauthorizedRes(
        res,
        "Requested user is unauthorized, Please sign up or login to get access."
      );
    } else {
      const userId = currentUser.id;
      const addNewSubscriptionRecord = await prisma.push_subscription.upsert({
        where: { endpoint },
        update: { userId },
        create: {
          userId,
          endpoint,
          p256dh: keys.p256dh,
          auth: keys.auth,
        },
      });

      if (!addNewSubscriptionRecord) {
        return notImplementedError(
          res,
          "Subscription record were not stored, Please try again later."
        );
      } else {
        successRes(res, "");
      }
    }
  } catch (error: unknown) {
    internalServerError(res, "Something went wrong. (Internal Server Error)");
  }
};

export default savePushSubscriptionCtrl;
