import type { SetStateAction } from "react";

export interface TypePasswordInput {
  inputId: string;
  serialId: string;
  passwordLabel: string;
  inputValue: (value: string) => void;
  validationError: boolean | undefined;
  errorMessage: string;
  setIsStrongPassword: (value: boolean) => void;
}

export interface TypeEmailInput {
  isRequired: boolean;
  inputLabel: string;
  defaultEmail?: string;
  emailValue: (value: string) => void;
  emailValidationError: boolean;
  placeHolderText?: string;
  fieldId: string;
}

export interface TypeTextAreaProps {
  textareaLabel: string;
  defaultText: string | undefined;
  onChange: React.Dispatch<SetStateAction<string>>;
  placeHolderText: string | undefined;
  isRequired: boolean;
  fieldId: string;
}

export interface TypeTextInputProps {
  inputLabel: string;
  defaultText: string | undefined;
  values?: string;
  textValue: (value: string) => void;
  placeHolderText: string | undefined;
  isRequired: boolean;
  fieldId: string;
  inputRef?: React.Ref<HTMLInputElement>;
}

export interface TypeCheckUserNameInput {
  inputLabel: string;
  defaultText: string | undefined;
  values: string;
  textValue: (value: string) => void;
  placeHolderText: string | undefined;
  isRequired: boolean;
  fieldId: string;
  inputRef?: React.Ref<HTMLInputElement>;
  setIsUserNameAvailable: (event: boolean) => void;
}

export interface TypeFilePreviewInput {
  defaultVal?: string | null;
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  isOnlyPDF?: boolean
}

export interface TypeNumberInput {
  inputLabel: string;
  defaultNumber?: number | undefined;
  number?: number | undefined
  numberValue: (value: number) => void;
  placeHolderText: string | undefined;
  isRequired: boolean;
  fieldId: string;
  customClasses?: string | undefined
}

export interface TypeTextEditorProps {
  editorLabel: string;
  textInputHeight: string;
  eventValue: string | undefined;
  eventHandler: (value: string) => void;
}

export interface TypeFileItem {
  url: string;
  file: File;
}
export interface TypeAdvanceInput {
  files: TypeFileItem[];
  setFiles: React.Dispatch<React.SetStateAction<TypeFileItem[]>>;
}

export interface TypeFileItem {
  url: string;
  file: File;
}

export interface TypeFilePreviewInput {
  files: TypeFileItem[];
  setFiles: React.Dispatch<React.SetStateAction<TypeFileItem[]>>;
}

export type DocumentType = "po" | "loa";

export interface TypeFileWithProgress {
  file?: File;
  url?: string;
  progress: number;
  error: string | null;
  id: string;
  isRemote: boolean;
}


export type TypeDateInput = {
  inputLabel: string;
  fieldId: string;
  defaultDate?: string; // yyyy-mm-dd
  placeHolderText?: string;
  isRequired?: boolean;
  minDate?: string;
  maxDate?: string;
  dateValue: (value: string) => void;
};
