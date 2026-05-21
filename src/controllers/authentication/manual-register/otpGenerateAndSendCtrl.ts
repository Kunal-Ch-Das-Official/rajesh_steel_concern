import { Request, Response } from "express";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import customSalting from "../../../utils/custom-salting/customSalting";
import redis from "../../../redis/redisClient";
import { otpVerificationKey } from "../../../redis/redisCacheKeys";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import sendVerificationOTP from "../../../email/sendVerificationOTP";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import successRes from "../../../utils/responses/success-res/successRes";

const otpGenerateAndSendCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const {
    userName,
    fullName,
    emailId,
    password,
    confirmPassword,
  }: {
    userName: string;
    fullName: string;
    emailId: string;
    password: string;
    confirmPassword: string;
  } = req.body;

  // ✅ Validate required fields
  if (!userName || !fullName || !emailId || !password || !confirmPassword) {
    return badRequestRes(res, "All fields are required to proceed.");
  }

  // ✅ Validate password match
  if (password !== confirmPassword) {
    return badRequestRes(res, "Password and Confirm Password do not match.");
  }

  try {
    // ✅ Check if user already exists by email OR username
    const existingUser = await prisma.users_data.findFirst({
      where: {
        OR: [{ emailId }, { userName }],
      },
    });

    if (existingUser) {
      if (existingUser.emailId === emailId) {
        return badRequestRes(res, "User with this email ID already exists.");
      }
      if (existingUser.userName === userName) {
        return badRequestRes(res, "User with this username already exists.");
      }
    }

    // ✅ Generate a random six-digit OTP
    const sixDigitCode = Math.floor(100000 + Math.random() * 900000).toString();

    // ✅ Hash password securely
    const passwordHash = await customSalting(password);

    // ✅ Prepare user data for Redis
    const usersData = {
      userName,
      fullName,
      emailId,
      passwordHash,
      verificationCode: sixDigitCode,
    };

    // ✅ Save to Redis with a 15-minute expiration
    const saveOtpToRedis = await redis.setex(
      `${otpVerificationKey}:${sixDigitCode}`,
      15 * 60, // 15 minutes
      JSON.stringify(usersData)
    );

    if (saveOtpToRedis !== "OK") {
      return notImplementedError(
        res,
        "Failed to store OTP in Redis. Please try again later."
      );
    }

    // ✅ Send OTP Email (wrapped in try-catch to handle async send errors gracefully)
    try {
      await sendVerificationOTP({
        to: emailId,
        subject: "Your Verification Code",
        html: `
          <p>Hello ${fullName},</p>
          <p>Your verification code is: <strong>${sixDigitCode}</strong></p>
          <p>This code will expire in 15 minutes.</p>
        `,
      });
    } catch (mailError) {
      console.error("Error sending verification email:", mailError);
      return internalServerError(
        res,
        "Failed to send verification email. Please try again later."
      );
    }

    // ✅ Success response
    return successRes(
      res,
      "Verification code sent successfully to your email."
    );
  } catch (error: unknown) {
    console.error("Error in OTP generation:", error);
    return internalServerError(res, (error as Error).message);
  }
};

export default otpGenerateAndSendCtrl;
