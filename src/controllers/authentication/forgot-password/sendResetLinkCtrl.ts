import { Request, Response } from "express";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import jwt from "jsonwebtoken";

import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

import emailValidator from "../../../utils/email-validator/emailValidator";
import envConfig from "../../../config/envConfig";
import sendAlertMail from "../../../email/sendAlertMail";

const sendResetLinkCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { emailId } = req.body;

    // ✅ Validate email presence
    if (!emailId) {
      return unprocessableRes(
        res,
        "Email ID is missing. Please provide a valid email."
      );
    }

    // ✅ Validate email format
    if (!emailValidator(emailId)) {
      return badRequestRes(
        res,
        "Invalid email format. Please provide a valid email address."
      );
    }

    // ✅ Find user in database
    const user = await prisma.users_data.findFirst({
      where: { emailId },
    });

    if (!user) {
      return notFoundRes(res, "No user found with the provided email ID.");
    }

    // ✅ Generate JWT reset token
    const token = jwt.sign({ userId: user.id }, envConfig.JWT_SECRET, {
      expiresIn: "15m", // Token valid for 15 minutes
    });

    // ✅ Construct secure reset URL
    const resetLink = `${envConfig.RAJESH_STEEL_CONCERN_CLIENT_URL}/reset-password/${user.id}/${token}`;

    // ✅ Send reset email
    try {
      await sendAlertMail(
        emailId,
        envConfig.SMTP_SENDER,
        "Password Reset Request - Rajesh Steel Concern",
        `
        <p>Dear ${user.userName || "User"},</p>
        <p>We received a request to reset your password. Please click the link below to set a new password. This link is valid for 15 minutes.</p>
        <p><a href="${resetLink}" target="_blank" style="color: #2563eb;">Reset Your Password</a></p>
        <p>If you did not request a password reset, please ignore this email.</p>
        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
        `
      );
    } catch (error: unknown) {
      console.error(
        "❌ Failed to send password reset email:",
        (error as Error).message
      );
      return notImplementedError(
        res,
        "Failed to send password reset email. Please try again later."
      );
    }

    // ✅ Respond success
    return successRes(
      res,
      "Password reset link has been sent to your email address."
    );
  } catch (error: unknown) {
    console.error("🔥 Unexpected error in sendResetLink:", error);
    return notImplementedError(
      res,
      (error as Error).message ||
        "An unexpected error occurred. Please try again later."
    );
  }
};

export default sendResetLinkCtrl;
