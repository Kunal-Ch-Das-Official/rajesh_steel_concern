import { Request, Response } from "express";
import prisma from "../../../prisma";

import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";
import sendAlertMail from "../../../email/sendAlertMail";
import envConfig from "../../../config/envConfig";

const removeManyUsersTempCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { usersId } = req.body as { usersId?: string[] };

  // 1. Validate payload once (not inside the loop)
  if (!Array.isArray(usersId) || usersId.length === 0) {
    return unprocessableRes(
      res,
      "User ids parameter should be a non-empty array."
    );
  }

  // 2. Fetch all requested users in one query
  const users = await prisma.users_data.findMany({
    where: {
      id: { in: usersId },
    },
  });

  if (users.length === 0) {
    return notFoundRes(res, "Requested users do not exist.");
  }

  // Optional strict check: fail if some IDs are missing
  if (users.length !== usersId.length) {
    return unprocessableRes(
      res,
      "Some user ids do not exist. Please provide valid user ids only."
    );
  }

  // 3. Bulk update all users in one query
  const updateResult = await prisma.users_data.updateMany({
    where: {
      id: { in: usersId },
    },
    data: {
      isRemoved: true,
      isActive: false,
      updatedAt: new Date(),
    },
  });

  if (updateResult.count === 0) {
    return notImplementedError(
      res,
      "Something went wrong. Unable to remove users."
    );
  }

  // 4. Send all emails in parallel (much faster than sequential awaits in a loop)
  const emailPromises = users.map((user) =>
    sendAlertMail(
      user.emailId,
      envConfig.SMTP_SENDER,
      "Account Suspension Message - Rajesh Steel Concern",
      `
        <p>Dear ${user.userName || "User"},</p>
        <p>We regret to inform you that we have suspended your account. Your account will be locked from now and you won't be able to log in to our portal.</p>
        <br/>
        <p>Please contact the support team for more information.</p>
        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
      `
    ).catch((err) => {
      // Avoid breaking all because of one email failure
      console.error(
        `Failed to send suspension email for user ${user.id}:`,
        err
      );
    })
  );

  // Option A: Wait for emails to finish before responding (still faster than sequential)
  await Promise.all(emailPromises);

  // Option B (even faster for the API user): do NOT await emails
  // emailPromises are already caught, so no unhandled rejections.
  // Example:
  // emailPromises; // just start them and don't await

  return successRes(res, "Requested users have been successfully removed.");
};

export default removeManyUsersTempCtrl;
