import { Request, Response } from "express";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import { otpVerificationKey } from "../../../redis/redisCacheKeys";
import redis from "../../../redis/redisClient";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import { v4 as uuid } from "uuid";
import createdRes from "../../../utils/responses/success-res/createdRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import sendWelcomeMail from "../../../email/sendWelcomeMail";
import { TypeUserEntry } from "../../../types/type-files/TypeUserEntry";
import envConfig from "../../../config/envConfig";

const manualRegisterCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { verificationCode }: { verificationCode?: string } = req.body;
  const {
    DIRECTOR_EMAIL_ONE,
    DIRECTOR_EMAIL_TWO,
    DIRECTOR_EMAIL_THREE,
    DIRECTOR_EMAIL_FOUR,
    DIRECTOR_EMAIL_FIVE,
  } = envConfig;

  const directorEmails = [
    DIRECTOR_EMAIL_ONE,
    DIRECTOR_EMAIL_TWO,
    DIRECTOR_EMAIL_THREE,
    DIRECTOR_EMAIL_FOUR,
    DIRECTOR_EMAIL_FIVE,
  ];

  try {
    if (!verificationCode) {
      return badRequestRes(res, "Verification code is required to proceed.");
    } else {
      const gaterCacheKey = `${otpVerificationKey}:${verificationCode}`;
      const getVerificationData = await redis.get(gaterCacheKey);
      const verificationData = getVerificationData
        ? JSON.parse(getVerificationData)
        : null;

      const entryId = uuid();

      // Find In DB if the user is a super user

      let isDirector: boolean = directorEmails.includes(
        verificationData.emailId
      );

      const registerNewUser = await prisma.users_data.create({
        data: {
          id: entryId,
          userName: verificationData.userName,
          fullName: verificationData.fullName,
          emailId: verificationData.emailId,
          isEmailVerified: true,
          password: verificationData.passwordHash,
          role: isDirector === true ? "DIRECTOR" : "USER",
          isActive: isDirector === true ? true : false,
          directorResponse: isDirector === true ? "SUCCESS" : "PENDING",
          respondBy: isDirector === true ? "SYSTEM" : null,
          respondAt: isDirector === true ? new Date() : null,
        } as TypeUserEntry,
      });

      if (registerNewUser) {
        await redis.del(gaterCacheKey);
        sendWelcomeMail({
          to: verificationData.emailId,
          subject: "Welcome to Rajesh Steel Concern",
          html: `<p>Dear ${verificationData.fullName},</p>
                 <p>Welcome to Rajesh Steel Concern! We are thrilled to have you on board.</p>
                 <p>Your account has been successfully created. Your account status is not active yet. It will be activated once approved by an admin.</p>
                 <p>We look forward to serving you and providing the best experience possible.</p>
                 <p>Please keep login credentials safe.</p>
                 <p>Best regards,<br/>Rajesh Steel Concern Team</p>`,
        });
        return createdRes(
          res,
          "User registered successfully, kindly wait for admin approval. Once approved, you will receive a confirmation email."
        );
      } else {
        return notImplementedError(
          res,
          "User registration failed. Please try again later."
        );
      }
    }
  } catch (error: unknown) {
    internalServerError(
      res,
      (error as Error).message || "Something went wrong please try again later."
    );
  }
};

export default manualRegisterCtrl;
