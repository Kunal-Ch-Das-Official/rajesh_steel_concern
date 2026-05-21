import { useEffect } from "react";
import { useLayoutStore } from "../../../store/useLayoutStore";

export const useSidebarResponsive = () => {
  const setIsMobile = useLayoutStore((s) => s.setIsMobile);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };

    handleResize(); // initial check
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, [setIsMobile]);
};
