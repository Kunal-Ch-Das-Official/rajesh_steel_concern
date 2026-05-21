import { Request, Response } from "express";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import { oauth2client } from "../../../config/googleConfig";
import axios from "axios";
import envConfig from "../../../config/envConfig";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import badGatewayError from "../../../utils/responses/server-error/badGatewayError";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import unauthorizedRes from "../../../utils/responses/client-error/unauthorizedRes";
import tokenGenerator from "../../../utils/token/tokenGenerator";
import sendWelcomeMail from "../../../email/sendWelcomeMail";
import internalServerError from "../../../utils/responses/server-error/internalServerError";

const googleLoginCtrl = async (req: Request, res: Response): Promise<void> => {
  const { code } = req.query;

  try {
    if (typeof code !== "string") {
      return unprocessableRes(
        res,
        "The provided format of the code by the google is invalid."
      );
    } else {
      const googleResponse = await oauth2client.getToken(code);
      oauth2client.setCredentials(googleResponse.tokens);

      const fetchedUser = await axios.get(envConfig.GOOGLE_AUTH_PROVIDER_URL, {
        headers: {
          Authorization: `Bearer ${googleResponse.tokens.access_token}`,
        },
      });

      if (!fetchedUser) {
        return notFoundRes(
          res,
          "Unable to fetch user data from google, please try again."
        );
      } else {
        const { email, name } = fetchedUser.data;
        if (!email || !name) {
          return badGatewayError(res, "Name or Email is missing.");
        }

        const checkIsUserExist = await prisma.users_data.findUnique({
          where: {
            emailId: email,
          },
        });

        if (!checkIsUserExist) {
          return unauthorizedRes(
            res,
            "Requested user does not exist in the database."
          );
        } else {
          if (checkIsUserExist.isActive === false) {
            return unauthorizedRes(
              res,
              "Account not been active yet, please wait until your account is being activate"
            );
          } else {
            await tokenGenerator(`access_token`, checkIsUserExist, true, res);
            sendWelcomeMail({
              to: checkIsUserExist.emailId,
              subject: "Welcome to Rajesh Steel Concern",
              html: `<p>Dear ${checkIsUserExist.fullName},</p>
                 <p>Welcome to Rajesh Steel Concern! We are thrilled to have you on board.</p>
                 <p>Your account has been successfully created. Your account status is not active yet. It will be activated once approved by an admin.</p>
                 <p>We look forward to serving you and providing the best experience possible.</p>
                 <p>Please keep login credentials safe.</p>
                 <p>Best regards,<br/>Rajesh Steel Concern Team</p>`,
            });
          }
        }
      }
    }
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message ||
        "Something went wrong, please try again later."
    );
  }
};

export default googleLoginCtrl;
