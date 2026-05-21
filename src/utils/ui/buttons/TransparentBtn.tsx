import React from "react";
import type { TypeIconBtn } from "../../../types/utility-types/ButtonTypes";

const TransparentBtn: React.FC<TypeIconBtn> = ({
  btnType,
  handleBtnClick,
  btnText,
  iconsLogo,
}) => {
  return (
    <button
      type={btnType}
      onClick={handleBtnClick}
      className="cursor-pointer w-full py-2 font-medium text-[#003375d9] hover:text-white
       bg-[#0048a700] hover:bg-[#003375d9] 
                  rounded-lg border border-[#003375d9] hover:shadow inline-flex space-x-2
                   items-center justify-center"
    >
      <span>{btnText}</span>
      {iconsLogo}
    </button>
  );
};

export default TransparentBtn;
