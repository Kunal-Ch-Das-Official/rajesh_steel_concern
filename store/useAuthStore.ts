import { create } from "zustand";

interface TypeAuthenticationStore {
  userId: string;
  userName: string;
  fullName: string;
  userAvatarUrl: string | null;
  email: string;
  role: "VENDOR" | "USER" | "EMPLOYEE" | "DIRECTOR" | "HUMAN_RESOURCE" | string;
  setUserId: (userId: string) => void;
  setUserName: (username: string) => void;
  setFullName: (fullname: string) => void;
  setUserAvatarUrl: (userAvatarUrl: string | null) => void;
  setEmail: (email: string) => void;
  setRole: (role: string) => void;
}

export const useAuthStore = create<TypeAuthenticationStore>((set) => ({
  userId: "",
  userName: "",
  fullName: "",
  userAvatarUrl: null,
  email: "",
  role: "",

  setUserId: (userId: string) => set({ userId: userId }),
  setUserName: (username: string) => set({ userName: username }),
  setFullName: (fullname: string) => set({ fullName: fullname }),
  setUserAvatarUrl: (userAvatarUrl: string | null) =>
    set({ userAvatarUrl: userAvatarUrl || null }),
  setEmail: (emailId: string) => set({ email: emailId }),
  setRole: (userRole: string) => set({ role: userRole }),
}));
