import React, { useEffect } from "react";
import NProgress from "nprogress";
import { Outlet, useLocation } from "react-router-dom";

import AppSidebar from "../layout/AppSidebar";
import Backdrop from "../layout/Backdrop";
import AppHeader from "../layout/AppHeader";

import { useLayoutStore } from "../../store/useLayoutStore";
import { useSidebarResponsive } from "../hooks/use-sidebar-responsive/useSidebarResponsive";

const LayoutContent: React.FC = () => {
  const { isExpanded, isHovered, isMobileOpen } = useLayoutStore();
  const location = useLocation();

  useSidebarResponsive();

  useEffect(() => {
    NProgress.start();
    const timeout = setTimeout(() => {
      NProgress.done();
    }, 300);
    return () => clearTimeout(timeout);
  }, [location.pathname]);

  return (
    <div className="min-h-screen xl:flex">
      <div>
        <AppSidebar />
        <Backdrop />
      </div>

      <div
        className={`flex-1 transition-all duration-300 ease-in-out ${
          isExpanded || isHovered ? "lg:ml-[290px]" : "lg:ml-[90px]"
        } ${isMobileOpen ? "ml-0" : ""}`}
      >
        <AppHeader />
        <div className="p-4 mx-auto max-w-(--breakpoint-2xl) md:p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

const PrivateConsole: React.FC = () => {
  return <LayoutContent />;
};

export default PrivateConsole;
