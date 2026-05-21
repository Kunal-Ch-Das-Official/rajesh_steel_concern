import { type ReactNode } from "react";

export interface TypeIconBtn {
  btnType: "submit" | "reset" | "button" | undefined;
  isShow?: boolean;
  handleBtnClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | undefined;
  btnText: string;
  iconsLogo: ReactNode | null;
  isDisable?: boolean
}
