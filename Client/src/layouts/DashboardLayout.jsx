
import { useEffect } from "react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import MobileNav from "../components/dashboard/MobileNav";

import useDashboardStore from "../store/useDashboardStore";

import {
  pageTransition,
  reducedMotionVariants,
} from "../utils/animations";

const DashboardLayout = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const shouldReduceMotion = useReducedMotion();

  const closeMobileMenu = useDashboardStore(
    (state) => state.closeMobileMenu
  );

  // Close mobile navigation on route changes
  // and when leaving the dashboard.

  useEffect(() => {
    closeMobileMenu();

    return () => {
      closeMobileMenu();
    };
  }, [pathname, closeMobileMenu]);

  return (
    <div
      className="
        flex min-h-dvh
        bg-primary text-heading
      "
    >
      {/* Accessibility skip link */}

      <a
        href="#dashboard-content"
        className="
          sr-only
          focus:not-sr-only
          focus:fixed
          focus:left-4 focus:top-4
          focus:z-100
          focus:border focus:border-border
          focus:bg-primary
          focus:p-3 focus:text-heading
        "
      >
        {t("common.skipDashboard")}
      </a>

      {/* Desktop sidebar */}

      <Sidebar />

      {/* Main workspace */}

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader />

        <main
          id="dashboard-content"
          tabIndex={-1}
          className="
            min-w-0 flex-1
            px-4 pt-6
            pb-[calc(5rem+env(safe-area-inset-bottom))]
            sm:px-6 sm:pt-8
            lg:px-8 lg:pb-8
          "
        >
          <div className="mx-auto w-full max-w-7xl">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathname}
                variants={
                  shouldReduceMotion
                    ? reducedMotionVariants
                    : pageTransition
                }
                initial={
                  shouldReduceMotion
                    ? false
                    : "hidden"
                }
                animate="visible"
                exit="exit"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Mobile bottom navigation */}

        <MobileNav />
      </div>
    </div>
  );
};

export default DashboardLayout;
