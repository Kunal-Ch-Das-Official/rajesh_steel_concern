import { Request, Response } from "express";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import successRes from "../../../utils/responses/success-res/successRes";
import sendAlertMail from "../../../email/sendAlertMail";
import envConfig from "../../../config/envConfig";
const removeSingleUserPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { userId }:{userId?: string} = req.params;

  if (!userId) {
    return badRequestRes(res, "User ID is required to remove a user");
  } else {
    const findUsersData = await prisma.users_data.findUnique({
      where: {
        id: userId,
      },
    });

    if (!findUsersData) {
      return notFoundRes(res, "Requested user does not exist");
    } else {
      if (findUsersData.isRemoved === true) {
        const removeUser = await prisma.users_data.delete({
          where: {
            id: userId,
          },
        });

        if (!removeUser) {
          return notFoundRes(res, "Failed to remove user");
        }

        await sendAlertMail(
          removeUser.emailId,
          envConfig.SMTP_SENDER,
          "Account Permanently Removed - Rajesh Steel Concern",
          `
        <p>Dear ${removeUser.userName || "User"},</p>
       <p>We regrate to inform you that your account has been parmanently removed by admin. </p>
       <br/>
       <p>Please contact to support team for more info</p>

        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
        `
        );

        return successRes(res, "User removed successfully");
      } else {
        return badRequestRes(
          res,
          "Requested user not been removed yet from the portal."
        );
      }
    }
  }
};

export default removeSingleUserPermtCtrl;
