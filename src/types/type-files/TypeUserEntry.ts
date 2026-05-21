export interface TypeUserEntry {
  id: string;
  userName: string;
  fullName: string;
  emailId: string;
  isEmailVerified: boolean;
  password?: string;
  role: "DIRECTOR" | "EMPLOYEE" | "VENDOR" | "USER" | "HUMAN_RESOURCE";
  directorResponse?: string;
  respondBy?: string;
  respondAt?: string | Date;
}
