import { Request, Response } from "express";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import emailValidator from "../../../utils/email-validator/emailValidator";
import bcrypt from "bcrypt";
import tokenGenerator from "../../../utils/token/tokenGenerator";
import unauthorizedRes from "../../../utils/responses/client-error/unauthorizedRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";

const manualLoginCtrl = async (req: Request, res: Response): Promise<void> => {
  const {
    emailId,
    password,
    isRememberMe,
  }: { emailId?: string; password?: string; isRememberMe: boolean } = req.body;

  try {
    if (!emailId || !password) {
      return badRequestRes(res, "All fields are required to proceed.");
    } else {
      const isEmailFormatValid: boolean = emailValidator(emailId); // Validate email format
      if (!isEmailFormatValid) {
        return badRequestRes(
          res,
          "Invalid email format please provide a valid email id."
        ); // Return bad request response if email format is invalid
      } else {
        const isEmailExists = await prisma.users_data.findFirst({
          where: {
            emailId: emailId,
          },
        });
        if (!isEmailExists) {
          return unauthorizedRes(
            res,
            "If you don't have an account, please create one."
          );
        } else {
          if (isEmailExists.isActive === false) {
            return unauthorizedRes(
              res,
              "Your account is not active yet. Please wait for admin approval. Once approved, you will receive a confirmation email."
            );
          } else {
            const isPasswordMatch = await bcrypt.compare(
              password,
              isEmailExists.password!
            );

            if (!isPasswordMatch) {
              return unauthorizedRes(
                res,
                "Invalid email or password. Please try again."
              );
            } else {
              await tokenGenerator(
                `access_token`,
                isEmailExists,
                isRememberMe,
                res
              );
            }
          }
        }
      }
    }
  } catch (error: unknown) {
    return internalServerError(res, (error as Error).message);
  }
};

export default manualLoginCtrl
