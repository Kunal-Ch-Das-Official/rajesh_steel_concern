import { create } from "zustand";

type LayoutStore = {
  isExpanded: boolean;
  isMobile: boolean;
  isMobileOpen: boolean;
  isHovered: boolean;
  activeItem: string | null;
  openSubmenu: string | null;

  // Actions
  setIsMobile: (isMobile: boolean) => void;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  setIsHovered: (value: boolean) => void;
  setActiveItem: (item: string | null) => void;
  toggleSubmenu: (item: string) => void;
};

export const useLayoutStore = create<LayoutStore>((set, get) => ({
  isExpanded: true,
  isMobile: false,
  isMobileOpen: false,
  isHovered: false,
  activeItem: null,
  openSubmenu: null,

  setIsMobile: (isMobile) =>
    set(() => ({
      isMobile,
      // close mobile sidebar automatically when switching to desktop
      ...(isMobile ? {} : { isMobileOpen: false }),
    })),

  toggleSidebar: () => {
    if (get().isMobile) return; // disable sidebar toggle in mobile
    set((state) => ({ isExpanded: !state.isExpanded }));
  },

  toggleMobileSidebar: () =>
    set((state) => ({ isMobileOpen: !state.isMobileOpen })),

  setIsHovered: (value) => set({ isHovered: value }),

  setActiveItem: (item) => set({ activeItem: item }),

  toggleSubmenu: (item) =>
    set((state) => ({
      openSubmenu: state.openSubmenu === item ? null : item,
    })),
}));
