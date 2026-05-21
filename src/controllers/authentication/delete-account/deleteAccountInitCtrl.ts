import { Request, Response } from "express";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../prisma";
import redis from "../../../redis/redisClient";
import { removeAccountOTPKey } from "../../../redis/redisCacheKeys";
import sendVerificationOTP from "../../../email/sendVerificationOTP";
import internalServerError from "../../../utils/responses/server-error/internalServerError";

const deleteAccountInitCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const userId = req.currentUser?.id;

  if (!userId) {
    return badRequestRes(
      res,
      "User ID is missing in request parameters. Please provide a valid User ID to proceed with account deletion."
    );
  } else {
    const findRequestedUser = await prisma.users_data.findUnique({
      where: {
        id: userId,
      },
    });

    if (!findRequestedUser) {
      return badRequestRes(
        res,
        "The specified user account does not exist. Please verify the User ID and try again."
      );
    } else {
      const sixDigitCode = Math.floor(
        100000 + Math.random() * 900000
      ).toString();

      const otpKeyDetails = {
        code: sixDigitCode,
        userId: findRequestedUser.id,
      };

      const saveOtpToRedis = await redis.setex(
        `${removeAccountOTPKey}:${sixDigitCode}`,
        15 * 60, // 15 minutes
        JSON.stringify(otpKeyDetails)
      );

      if (!saveOtpToRedis) {
        return badRequestRes(
          res,
          "Failed to initiate account deletion process. Please try again later."
        );
      } else {
        // ✅ Send OTP Email (wrapped in try-catch to handle async send errors gracefully)
        try {
          await sendVerificationOTP({
            to: findRequestedUser.emailId,
            subject: "Your Verification Code",
            html: `
          <p>Hello ${findRequestedUser.fullName},</p>
          <p>Your verification code is: <strong>${sixDigitCode}</strong></p>
          <p>This code will expire in 15 minutes.</p>
        `,
          });

          return <any>res.status(200).json({
            message: "Successful!",
            details:
              "OTP sent successfully to the registered email address. Please check your inbox to proceed with account deletion.",
            user: findRequestedUser,
          });
        } catch (mailError) {
          console.error("Error sending verification email:", mailError);
          return internalServerError(
            res,
            "Failed to send verification email. Please try again later."
          );
        }
      }
    }
  }
};

export default deleteAccountInitCtrl;
