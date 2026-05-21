import { create } from "zustand";

interface TypeNewRegistrationStore {
  userName: string;
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  setUserNameGlobal: (userName: string) => void;
  setFullNameGlobal: (fullName: string) => void;
  setEmailIdGlobal: (emailId: string) => void;
  setPasswordGlobal: (password: string) => void;
  setConfirmPasswordGlobal: (confirmPassword: string) => void;
}

export const useSignUpDataStore = create<TypeNewRegistrationStore>((set) => ({
  userName: "",
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  setUserNameGlobal: (userNameGlobal: string) =>
    set({ userName: userNameGlobal }),
  setFullNameGlobal: (fullNameGlobal: string) =>
    set({ fullName: fullNameGlobal }),
  setEmailIdGlobal: (emailGlobal: string) => set({ email: emailGlobal }),
  setPasswordGlobal: (passwordGlobal: string) =>
    set({ password: passwordGlobal }),
  setConfirmPasswordGlobal: (confirmPasswordGlobal: string) =>
    set({ confirmPassword: confirmPasswordGlobal }),
}));
