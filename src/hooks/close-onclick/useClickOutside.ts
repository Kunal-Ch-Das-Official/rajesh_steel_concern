import { useCallback, useEffect } from "react";

export const useClickOutside = (
  sidebarRef: React.RefObject<HTMLElement | null>,
  isSidebarOpen: boolean,
  setIsSidebarOpen: (value: boolean) => void
) => {
  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        if (isSidebarOpen === true) {
          setIsSidebarOpen(false);
        }
      }
    },
    [isSidebarOpen, setIsSidebarOpen, sidebarRef]
  );

  // Is side bar is open then listen the event otherwise remove listener
  useEffect(() => {
    if (isSidebarOpen === true) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    // Clean up event listener on component unmount
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSidebarOpen, handleClickOutside]);
};
