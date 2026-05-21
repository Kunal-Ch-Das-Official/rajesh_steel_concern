import React from "react";
import { Link } from "react-router-dom";

interface AdvanceLinkProps {
  isDisabled: boolean;
  url: string;
  children: React.ReactNode;
  title: string[];
}

const AdvanceLink: React.FC<AdvanceLinkProps> = ({
  isDisabled,
  url,
  children,
  title,
}) => {
  return (
    <Link
      title={isDisabled ? title[0] : title[1]}
      to={isDisabled ? "#" : url}
      onClick={(e) => {
        if (isDisabled) e.preventDefault();
      }}
      className={`transition-colors
        ${
          isDisabled
            ? "hover:pointer-events-none text-gray-400 opacity-40 cursor-not-allowed"
            : "cursor-pointer text-gray-500 hover:text-green-600"
        }`}
      aria-disabled={isDisabled}
    >
      {children}
    </Link>
  );
};

export default AdvanceLink;
