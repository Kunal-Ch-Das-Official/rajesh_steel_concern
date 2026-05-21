import React from "react";
import brandLogo from "../../../assets/icons/rajesh_steel_logo_clean.png";

const Spinner: React.FC = () => {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-gray-500 animate-pulse">
        {/* Loading indicator  */}
        <div className="flex flex-col gap-4 w-full items-center justify-center">
          <div className="w-20 h-20 flex items-center justify-center">
            {/* Spinner */}
            <div
              className="absolute w-[100px] h-[100px] border-4 border-gray-300 
                 border-t-[#172154] border-b-[#990540] rounded-full animate-spin"
            />

            {/* Static Image */}
            <img
              src={brandLogo}
              alt="Rajesh Steel Concern"
              width={70}
              height={70}
              className="mt-2"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Spinner;
