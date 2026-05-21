import { Request, Response } from "express";
import { oauth2client } from "../../../config/googleConfig";
import axios from "axios";
import envConfig from "../../../config/envConfig";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import { v4 as uuidv4 } from "uuid";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import createdRes from "../../../utils/responses/success-res/createdRes";
import unprocessableRes from "../../../utils/responses/client-error/unprocessableRes";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";

const googleRegistrationCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { code } = req.query;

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

    if (typeof code !== "string") {
      return unprocessableRes(res, "Invalid or missing code parameter");
    }

    // 1. Exchange code for tokens
    const googleResponse = await oauth2client.getToken(code);
    oauth2client.setCredentials(googleResponse.tokens);

    // 2. Fetch user info from Google
    const fetchedUser = await axios.get(envConfig.GOOGLE_AUTH_PROVIDER_URL, {
      headers: {
        Authorization: `Bearer ${googleResponse.tokens.access_token}`,
      },
    });

    if (!fetchedUser || !fetchedUser.data) {
      return notFoundRes(res, "User not found from Google.");
    }

    const { email, name, picture } = fetchedUser.data;

    if (!email || !name) {
      return badRequestRes(res, "Missing required user fields from Google.");
    }

    // 3. Check if user exists
    const isPreviousUser = await prisma.users_data.findUnique({
      where: { emailId: email },
    });


    if(isPreviousUser?.isActive === false){
      unprocessableRes(res, "This account status is not active. Please contact to admin to activate this profile.")
    }


    if (isPreviousUser?.emailId === email) {
      return badRequestRes(res, "User already registered, proceed to login. ");
    }

    const isDirector = directorEmails.includes(email);
    // 4. Create new user
    const entryId = uuidv4();
    const createUsername = name.trim().toLowerCase();

    const registerNewUser = await prisma.users_data.create({
      data: {
        id: entryId,
        userName: createUsername,
        fullName: name,
        avatar: picture,
        emailId: email,
        isEmailVerified: true,
        role: isDirector === true ? "DIRECTOR" : "USER",
        isActive: isDirector === true ? true : false,
        directorResponse: isDirector=== true ? "APPROVED" : "PENDING",
        respondBy: isDirector === true ? "System" : null,
        respondAt: isDirector=== true ? new Date() : null,
        isGoogleUser: true,
      },
    });

    if (!registerNewUser) {
      return notImplementedError(
        res,
        "Unable to register user. Try again later."
      );
    } else {
      if (isDirector) {
        return createdRes(
          res,
          "User registered successfully as director. Please go and sign in"
        );
      } else {
        return createdRes(
          res,
          "User registered successfully. Please wait for admin approval"
        );
      }
    }
  } catch (error) {
    console.error("Google Registration Error:", error);
    return notImplementedError(res, "Internal server error.");
  }
};

export default googleRegistrationCtrl;
