import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload as DefaultJwtPayload } from "jsonwebtoken";
import envConfig from "../../config/envConfig";
import authRequireRes from "../../utils/responses/client-error/authRequiredRes";
import forbiddenRes from "../../utils/responses/client-error/forbiddenRes";
import unauthorizedRes from "../../utils/responses/client-error/unauthorizedRes";
import {
  forgotCookieOptions,
  rememberCookieOptions,
} from "../../utils/cookies/cookieOptions";
import prisma from "../../prisma";
import { TypeUsersData } from "../../types/authentication/UsersType";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";

interface JwtPayload extends DefaultJwtPayload {
  userId: string;
  userRole: "DIRECTOR" | "EMPLOYEE" | "VENDOR" | "USER" | "HUMAN_RESOURCE";
}

declare module "express-serve-static-core" {
  interface Request {
    currentUser?: TypeUsersData;
  }
}

const roleAccessVerifier = (...allowedRoles: JwtPayload["userRole"][]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const token = req.cookies?.access_token;

    // 1️⃣ Token missing
    if (!token) return authRequireRes(res, "Authentication token is missing.");

    try {
      // 2️⃣ Verify token
      const decoded = jwt.verify(token, envConfig.JWT_SECRET) as JwtPayload;

      if (!decoded?.userId || !decoded?.userRole) {
        return authRequireRes(
          res,
          "Invalid access token. Or if expired, please login again."
        );
      }

      // 3️⃣ Role not permitted
      if (!allowedRoles.includes(decoded.userRole)) {
        return forbiddenRes(
          res,
          "You do not have permission to access this resource."
        );
      }

      // 4️⃣ Find user by ID and role
      const user = await prisma.users_data.findFirst({
        where: { id: decoded.userId, role: decoded.userRole },
      });

      if (!user) {
        res.clearCookie(
          "access_token",
          forgotCookieOptions || rememberCookieOptions
        );
        return unauthorizedRes(
          res,
          "You are not authorized to access this resource."
        );
      }

      if (user.isActive === false) {
        res.clearCookie(
          "access_token",
          forgotCookieOptions || rememberCookieOptions
        );

        return badRequestRes(
          res,
          "You are not authorized to access this resource."
        );
      }

      // 5️⃣ Attach user to request
      req.currentUser = user;
      next();
    } catch (error) {
      // 6️⃣ Handle JWT errors
      if (error instanceof jwt.TokenExpiredError) {
        res.clearCookie(
          "access_token",
          forgotCookieOptions || rememberCookieOptions
        );
        return unauthorizedRes(res, "Session expired. Please log in again.");
      }

      if (error instanceof jwt.JsonWebTokenError) {
        res.clearCookie(
          "access_token",
          forgotCookieOptions || rememberCookieOptions
        );
        return authRequireRes(res, "Invalid authentication token.");
      }

      console.error("Authorization error:", error);
      return <any>res.status(500).json({ message: "Internal server error." });
    }
  };
};

export default roleAccessVerifier;
