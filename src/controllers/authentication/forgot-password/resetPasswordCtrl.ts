import { Request, Response } from "express";
import jwt from "jsonwebtoken";


// or if your prisma client file is inside src/prisma/client.ts

import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";

import customSalting from "../../../utils/custom-salting/customSalting";
import sendAlertMail from "../../../email/sendAlertMail";
import envConfig from "../../../config/envConfig";
import prisma from "../../../prisma";

const resetPasswordCtrl = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, token }:{userId?:string, token?: string} = req.params;
    const { newPassword, confirmPassword } = req.body;

    // ✅ Step 0: Validate params are strings
    if (typeof userId !== "string" || typeof token !== "string") {
      return unprocessableRes(res, "Invalid request parameters.");
    }

    // ✅ Step 1: Validate input
    if (!newPassword || !confirmPassword) {
      return unprocessableRes(
        res,
        "Both new password and confirm password are required."
      );
    }

    if (newPassword !== confirmPassword) {
      return unprocessableRes(res, "Passwords do not match. Please try again.");
    }

    // ✅ Step 2: Verify user existence
    const user = await prisma.users_data.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return notFoundRes(res, "User not found with the provided ID.");
    }

    // ✅ Step 3: Verify reset token validity
    try {
      jwt.verify(token, envConfig.JWT_SECRET);
    } catch (error) {
      return unprocessableRes(
        res,
        "Reset link is invalid or has expired. Please request a new one."
      );
    }

    // ✅ Step 4: Hash new password securely
    const hashedPassword = await customSalting(newPassword);

    // ✅ Step 5: Update password in the database
    const updatedUser = await prisma.users_data.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    if (!updatedUser) {
      return notImplementedError(
        res,
        "Something went wrong while updating your password. Please try again later."
      );
    }

    // ✅ Step 6: Send confirmation email (non-blocking)
    try {
      await sendAlertMail(
        user.emailId,
        envConfig.SMTP_SENDER,
        "Password Successfully Reset - Rajesh Steel Concern",
        `
        <p>Dear ${user.fullName || "User"},</p>
        <p>Your password has been successfully reset.</p>
        <p>If you did not initiate this change, please contact our support team immediately.</p>
        <p>Best regards,<br/>Rajesh Steel Concern Team</p>
        `
      );
    } catch (error: unknown) {
      console.error("⚠️ Failed to send confirmation email:", (error as Error).message);
      // Do not return error — password reset is successful regardless
    }

    // ✅ Step 7: Return success response
    return successRes(res, "Password has been successfully reset.");
  } catch (error: unknown) {
    console.error("🔥 Unexpected error in resetPassword:", error);
    return notImplementedError(
      res,
      (error as Error).message ||
        "An unexpected error occurred. Please try again later."
    );
  }
};

export default resetPasswordCtrl;
