import React from "react";
import loaderStyle from "./pageLoader.module.css";

const PageLoader: React.FC = () => {
  return (
    <div
      className={`min-h-screen ${loaderStyle.overlay} fixed inset-0  px-4 flex-wrap justify-center 
          items-center w-full h-full z-99999 before:fixed before:inset-0 before:w-full before:h-full overflow-auto`}
    >
      <div className="flex justify-center items-center relative top-1/2 mx-auto">
        <div className={loaderStyle.loader}></div>
      </div>
    </div>
  );
};

export default PageLoader;
