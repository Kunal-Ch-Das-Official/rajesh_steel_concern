import React from "react";
import { IoIosArrowBack } from "react-icons/io";
import { Link } from "react-router";

const PublicBreadCrumb: React.FC<{ navigateTo: string, btnContent: string }> = ({ navigateTo, btnContent }) => {
  return (
    <div className="w-full">
      <Link
        to={navigateTo}
        className="inline-flex items-center text-sm text-gray-500 
          transition-colors hover:text-gray-700 font-semibold"
      >
        <IoIosArrowBack className="size-5" />
        {btnContent}
      </Link>
    </div>
  );
};

export default PublicBreadCrumb;
