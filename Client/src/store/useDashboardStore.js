
import { create } from "zustand";
import { persist } from "zustand/middleware";

const useDashboardStore = create(
  persist(
    (set) => ({
      // Desktop sidebar state
      isSidebarCollapsed: false,

      // Mobile navigation state
      isMobileMenuOpen: false,

      toggleSidebar: () =>
        set((state) => ({
          isSidebarCollapsed:
            !state.isSidebarCollapsed,
        })),

      setSidebarCollapsed: (collapsed) =>
        set({
          isSidebarCollapsed: collapsed,
        }),

      openMobileMenu: () =>
        set({
          isMobileMenuOpen: true,
        }),

      closeMobileMenu: () =>
        set({
          isMobileMenuOpen: false,
        }),

      toggleMobileMenu: () =>
        set((state) => ({
          isMobileMenuOpen:
            !state.isMobileMenuOpen,
        })),
    }),
    {
      name: "ak-dashboard",

      // Persist only desktop preference
      partialize: (state) => ({
        isSidebarCollapsed:
          state.isSidebarCollapsed,
      }),
    }
  )
);

export default useDashboardStore;
