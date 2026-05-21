export interface TypeNotice {
  popupTitle: string;
  popupDetails: string;
  mountUnmount: boolean;
  setMountUnmount: (params: boolean) => void;
  closeBtnColor: string;
  closeBtnText: string;
}

export interface TypeConfirmation {
  popupTitle: string;
  popupDetails: string;
  mountUnmount: boolean;
  setMountUnmount: (params: boolean) => void;
  confirmHandler: () => void
  confirmBtnColor: string;
  confirmBtnText: string;
  cancelBtnColor: string;
  cancelBtnText: string;
}
