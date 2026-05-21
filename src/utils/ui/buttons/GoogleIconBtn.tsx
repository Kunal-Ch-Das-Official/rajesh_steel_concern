import React from "react";
import type { TypeIconBtn } from "../../../types/utility-types/ButtonTypes";



const GoogleIconBtn: React.FC<TypeIconBtn> = ({
  btnType,
  handleBtnClick,
  btnText,
  iconsLogo,
}) => {
  return (
    <button
      type={btnType}
      onClick={handleBtnClick}
      className="w-full text-center py-1.5 border flex space-x-2 items-center my-0
              justify-center border-slate-400 font-semibold cursor-pointer rounded-lg text-slate-700
               hover:border-slate-600 hover:text-slate-900 hover:shadow transition duration-150"
    >
      {iconsLogo}
      <span>{btnText}</span>
    </button>
  );
};

export default GoogleIconBtn;
