
export interface TypeRememberCookies {
  httpOnly: boolean; // Prevent JavaScript access to the cookie
  secure: boolean; // Use HTTPS in production
  sameSite: "strict" | "lax" | "none"; // Control cross-site behavior
  maxAge: number; // Expiration time in milliseconds
  priority?: "high" | "low" | "medium"; // Priority of the cookie
  domain?: string;
  path?: string;
}
export interface TypeForgetCookies {
  httpOnly: boolean; // Prevent JavaScript access to the cookie
  secure: boolean; // Use HTTPS in production
  sameSite: "strict" | "lax" | "none"; // Control cross-site behavior
  priority?: "high" | "low" | "medium"; // Priority of the cookie
  domain?: string;
  path?: string;
}