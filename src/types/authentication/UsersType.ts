
export type TypeRole = 
  | "DIRECTOR"
  | "EMPLOYEE"
  | "VENDOR"
  | "USER"
  | "HUMAN_RESOURCE";

export interface TypeUsersData {
  id: string;
  userName: string;
  fullName: string;
  emailId: string;
  isEmailVerified: boolean;
  isActive: boolean;
  password?: string | null;
  isGoogleUser: boolean;
  avatar?: string | null;
  avatarPublicId?: string | null;
  phoneNumber?: string | null;
  phoneVerified: boolean;
  role: TypeRole;
  address?: string | null;
  pinCode?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  ordersCount?: number | null;
  createdAt: Date;
  updatedAt?: Date | null;
}
