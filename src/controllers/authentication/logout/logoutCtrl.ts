import { Request, Response } from "express";
import successRes from "../../../utils/responses/success-res/successRes";
import {
  forgotCookieOptions,
  rememberCookieOptions,
} from "../../../utils/cookies/cookieOptions";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";

const logoutUserCtrl = async (req: Request, res: Response): Promise<void> => {
  const isUser = req.currentUser;
  if (!isUser) {
    return badRequestRes(
      res,
      "Logged-in user was not found. Please login before logout. ",
    );
  }

  res.clearCookie("access_token", rememberCookieOptions);
  res.clearCookie("access_token", forgotCookieOptions);

  return successRes(res, "Requested user has been logged out successfully.");
};

export default logoutUserCtrl;
