import type { Dispatch, SetStateAction } from "react";
import type {
  TenderCosting,
  TypePurchaseOrder,
  TypeUserData,
} from "../api-response/TypeApiResponse";

export interface SignUpFormProps {
  userName: string;
  setNewUsername: (event: string) => void;
  setIsUserNameAvailable: (event: boolean) => void;
  setFullName: (event: string) => void;
  setNewEmailAddress: (event: string) => void;
  setSignupPassword: (event: string) => void;
  setSignupConfirmPassword: (event: string) => void;
  setIsStrongPassword: (event: boolean) => void;
  handleTermsAndConds: (value: React.ChangeEvent<HTMLInputElement>) => void;
  handleManualSignup: (
    value: React.FormEvent<HTMLFormElement>
  ) => Promise<void>;
  handleGoogleSignup: () => void;
  isEmailNotValid: boolean;
  isPasswordError: boolean;
  termsNotCheckError: boolean;
  registerFormRef: React.RefObject<HTMLFormElement | null>;
}

export interface SignInComponentProps {
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  setIsStrongPassword: (value: boolean) => void;
  isEmailNotValid: boolean;
  onsubmitHandler: (value: React.FormEvent<HTMLFormElement>) => Promise<void>;
  handleRemember: (value: React.ChangeEvent<HTMLInputElement>) => void;
  handleGoogleLogin: () => void;
}

export interface TypeOTPVerification {
  headingText: string;
  subHeadingText: string;
  buttonDynamicStyle: string;
  buttonText: string;
  otp: string[];
  setOtp: (otp: string[]) => void;
  handleVerifyBtnClick: () => Promise<void>;
  onResendBtnClickHandler: () => Promise<void>;
  recipientEmail: string | undefined;
  isRemoveVerifier: boolean;
}

export interface TypeForgotPassword {
  setEmail: (email: string) => void;
  isEmailNotValid: boolean;
  handleSendLink: (event: React.FormEvent<HTMLFormElement>) => void;
  setTermsTrue: (termsTrue: boolean) => void;
}

export interface TypeResetPassword {
  setTermsTrue: (termsTrue: boolean) => void;
  passwordError: boolean;
  setPassword: (password: string) => void;
  setIsStrongPassword: (event: boolean) => void;
  setConfirmPassword: (confirmPassword: string) => void;
  handleResetPassword?: (event: React.FormEvent<HTMLFormElement>) => void;
  handleChangePassword?: (event: React.FormEvent<HTMLFormElement>) => void;
}

export interface TypeProfileUpdateProps {
  setNewFullName: Dispatch<SetStateAction<string | null>>;
  setNewStreetName: Dispatch<SetStateAction<string | null>>;
  setNewPincode: Dispatch<SetStateAction<string | null>>;
  setNewCity: Dispatch<SetStateAction<string | null>>;
  setNewRegionalState: Dispatch<SetStateAction<string | null>>;
  setNewCountry: Dispatch<SetStateAction<string | null>>;
  handleProfileUpdate: (
    event: React.FormEvent<HTMLFormElement>
  ) => Promise<void>;
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  userData: TypeUserData | null;
}

export interface TypeProfileUpdate {
  // 1. Full Name
  currentName: string | null;
  setFullName: Dispatch<SetStateAction<string | null>>;

  //   2. Street Name
  currentStreetName: string | null;
  setStreetName: Dispatch<SetStateAction<string | null>>;

  // 3. Pin Code
  currentPinCode: string | null;
  setPinCode: Dispatch<SetStateAction<string | null>>;

  // 5. City
  currentCity: string | null;
  setCity: Dispatch<SetStateAction<string | null>>;

  // 6. State
  currentRegionalState: string | null;
  setRegionalState: Dispatch<SetStateAction<string | null>>;

  // 7. Country
  currentCountry: string | null;
  setCountry: Dispatch<SetStateAction<string | null>>;

  handleSaveChanges: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isOpen: boolean;
  closeModal: () => void;
}

export type LprDetail = {
  companyName: string;
  zone: string;
  quotation: number;
};

export type ConsigneeDetail = {
  location: string;
  state: string;
  quantity: number;
  quantityType: "SET" | "NOS"
};

export type TenderFormState = {
  tenderDocument: File | null;
  requiredItemDescription: string;
  lprDetails: LprDetail[];
  consignee: ConsigneeDetail[];
};

export interface TypeAllTenderDocument {
  id: string;
  itemName: string;
  tenderNo: string;
  tenderDate: Date | string;
  tenderFile: {
    publicId: string;
    accessUrl: string;
  };
  createdAt: string;
  updatedAt: string | null;
  isRemoved: boolean;
  costings: TenderCosting[];
  purchaseOrder: TypePurchaseOrder | null
}

export interface TypeAddRawMaterialData {
  id?: string;
  itemName: string;
  ratePerKg: string;
  weightPerPcs: string;
  inwardCarriageCharge: number;
}

export interface TypeMakingCharge {
  cause: string;
  rate: string;
}

export interface TypeFreightCharge {
  consignee: string;
  rate: string;
  totalQty: string;
  quantityType: "KG" | "PCS" | "SET" | string;
}


export interface TypeSingleUploadInput {
  file: File | null;
  previewUrl: string;
};