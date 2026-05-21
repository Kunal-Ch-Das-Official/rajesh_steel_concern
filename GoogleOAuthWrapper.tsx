// Restore Check
import { GoogleOAuthProvider } from "@react-oauth/google";

import { type ReactNode } from "react";
import envConfig from "./src/config/envConfig";

export const GoogleOAuthWrapper = ({ children }: { children: ReactNode }) => {
  return (
    <GoogleOAuthProvider clientId={envConfig.GOOGLE_AUTH_CLIENT_ID}>
      {children}
    </GoogleOAuthProvider>

  );
};
