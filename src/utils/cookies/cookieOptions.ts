import envConfig from "../../config/envConfig";
import {
  TypeForgetCookies,
  TypeRememberCookies,
} from "../../types/cookies/TypeCookies";

const isProduction = envConfig.NODE_ENV === "production";

// 1. Cookie Options #remember 30 days
export const rememberCookieOptions: TypeRememberCookies = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  priority: "high", // High priority for client cookies
  domain: isProduction ? ".rajeshsteelconcern.com" : undefined,
  path: "/",
};

// 2. Forget cookie option #no remember
export const forgotCookieOptions: TypeForgetCookies = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  domain: isProduction ? ".rajeshsteelconcern.com" : undefined,
  path: "/",
};
