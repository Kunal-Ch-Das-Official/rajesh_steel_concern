import { Request, Response } from "express";
import prisma from "../../../prisma";

import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import cloudDestroyerMany from "../../../helper/asset-handler/cloudDestroyerMany";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";
import sendAlertMail from "../../../email/sendAlertMail";
import envConfig from "../../../config/envConfig";
import internalServerError from "../../../utils/responses/server-error/internalServerError";

const removeManyUsersPermtCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { usersId }: { usersId?: string[] } = req.body;

  if (!Array.isArray(usersId) || usersId.length === 0) {
    return unprocessableRes(
      res,
      "User ids parameter should be a non-empty array."
    );
  }

  try {
    // 1. Fetch all users
    const users = await prisma.users_data.findMany({
      where: { id: { in: usersId } },
    });

    if (users.length === 0) {
      return notFoundRes(res, "Requested users do not exist.");
    }

    // Optional strict check
    if (users.length !== usersId.length) {
      return unprocessableRes(
        res,
        "Some user ids do not exist. Please provide valid user ids only."
      );
    }

    // 2. Ensure ALL are temporarily removed
    const notRemovedUsers = users.filter((u) => u.isRemoved !== true);
    if (notRemovedUsers.length > 0) {
      return unprocessableRes(
        res,
        "Some users were not removed temporarily from records. They cannot be removed permanently."
      );
    }

    // 3. Delete from DB first (authoritative state)
    const deleteManyUsers = await prisma.users_data.deleteMany({
      where: { id: { in: usersId } },
    });

    if (deleteManyUsers.count === 0) {
      return notImplementedError(
        res,
        "Something went wrong. Unable to remove users permanently."
      );
    }

    // 4. Side effects (assets + emails) — failures should NOT break the response

    // Cloud asset deletion (make sure you’re passing the right identifier)
    cloudDestroyerMany(
      users.map((user) => user.id) // or user.avatarPublicId, etc.
    ).catch((err) => {
      console.error("Failed to destroy some user assets:", err);
    });

    // Email sending in parallel
    const emailPromises = users.map((user) =>
      sendAlertMail(
        user.emailId,
        envConfig.SMTP_SENDER,
        "Account Removed Permanently - Rajesh Steel Concern",
        `
        <p>Dear ${user.userName || "User"},</p>
        <p>We regret to inform you that your account has been removed permanently.</p>
        <br/>
        <p>Please contact the support team for more information.</p>
        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
        `
      ).catch((err) => {
        console.error(
          `Failed to send permanent removal email for user ${user.id}:`,
          err
        );
      })
    );

    // Option 1: fire-and-forget (fast response)
    // Do NOT await, just start them:
    // emailPromises;

    // Option 2: wait for emails to be attempted before responding:
    await Promise.all(emailPromises);

    return successRes(
      res,
      "All provided users’ accounts have been removed permanently from our database."
    );
  } catch (error: unknown) {
    console.error("removeManyUsersPermtCtrl error:", error);

    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later."
    );
  }
};

export default removeManyUsersPermtCtrl;
