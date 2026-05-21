import jwt from "jsonwebtoken";
import envConfig from "../../config/envConfig";
import { Response } from "express";
import {
  forgotCookieOptions,
  rememberCookieOptions,
} from "../cookies/cookieOptions";
import { TypeUsersData } from "../../types/authentication/UsersType";
import {TypeApiResponse} from "../../types/api-response/TypeApiResponse";
import unauthorizedRes from "../responses/client-error/unauthorizedRes";
import successRes from "../responses/success-res/successRes";
import notImplementedError from "../responses/server-error/notImplementedError";
import sendAlertMail from "../../email/sendAlertMail";

// / Function to generate JWT token and send response with authentication details
const tokenGenerator = async (
  cookieName: string,
  user: TypeUsersData,
  rememberUser: boolean,
  res: Response<TypeApiResponse>
) => {


  const token = jwt.sign({ userId: user.id, userRole: user.role }, envConfig.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "30d",
  });
  // During token verification
  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, envConfig.JWT_SECRET);
  } catch (err) {
    return unauthorizedRes(res, (err as Error).message);
  }


  if (token) {
    res.cookie(
      cookieName,
      token,
      rememberUser === true ? rememberCookieOptions : forgotCookieOptions
    ); // Set the JWT token in cookies
    const { userName, emailId } = user; // Extract username and email from user object


    // Send an email alert notifying the user of successful login
    await sendAlertMail(
      emailId,
      envConfig.SMTP_SENDER,
      "You've Successfully Logged In to Rajesh Steel Concern.",
      `<p>Dear ${userName},</p><p>Welcome to Rajesh Steel Concern! We're glad to have you on board.</p>` +
        `<p>This is a confirmation that you have successfully logged into your account associated with this email address.</p>` +
        `<p>If you did not initiate this login, please reset your password immediately or contact our support team.</p>` +
        `<p>Best regards,<br/>Rajesh Steel Concern Team</p>`
    ).catch((err) => {
      console.error("Failed to send login alert:", err.message); // Log error if email sending fails
    });

    return successRes(res, "Login successful, welcome aboard!"); // Return success response
  } else {
    return notImplementedError(res, "Unable to generate token"); // Return not implemented response if token generation fails
  }
};

export default tokenGenerator;
