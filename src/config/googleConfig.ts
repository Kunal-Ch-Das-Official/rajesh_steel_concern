import { google } from "googleapis";
import envConfig from "./envConfig";

// Create config
export const oauth2client = new google.auth.OAuth2(
  envConfig.GOOGLE_AUTH_CLIENT_ID,
  envConfig.GOOGLE_AUTH_CLIENT_SECRET,
  "postmessage"
);
