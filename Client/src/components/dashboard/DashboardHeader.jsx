import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageToggle from "../common/LanguageToggle";

import { motion, AnimatePresence, useReducedMotion } from "motion/react";

import {
  ChevronDown,
  LogOut,
  ArrowUpRight,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import Logo from "../common/Logo";
import ThemeToggle from "../common/ThemeToggle";

import useAuthStore from "../../store/useAuthStore";
import useDashboardStore from "../../store/useDashboardStore";

import { getDashboardNav } from "../../config/dashboardNav";

const DashboardHeader = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const shouldReduceMotion = useReducedMotion();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isLoading = useAuthStore((state) => state.isLoading);

  const closeMobileMenu = useDashboardStore((state) => state.closeMobileMenu);

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  const navigation = getDashboardNav(user?.role);

  const currentPage = navigation.find((item) => item.path === pathname);

  const pageTitle = t(`nav.${currentPage?.label || "Dashboard"}`);

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "AK";

  // Close dropdown on outside click or Escape

  useEffect(() => {
    if (!isProfileOpen) return;

    const handlePointerDown = (event) => {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileOpen]);

  const handleLogout = async () => {
    if (isLoading) return;

    setIsProfileOpen(false);
    closeMobileMenu();

    await logout();

    // ProtectedRoute automatically redirects
    // the user after authentication is cleared.
  };

  return (
    <header
      className="
        sticky top-0 z-30
        border-b border-border
        bg-primary/95 backdrop-blur-md
      "
    >
      <div
        className="
          flex min-h-18
          items-center justify-between
          gap-3 px-4 sm:px-6
        "
      >
        {/* Mobile branding */}

        <Link
          to="/dashboard"
          aria-label="AK Fitness dashboard"
          className="shrink-0 lg:hidden"
        >
          <Logo size="sm" />
        </Link>

        {/* Desktop page title */}

        <div className="hidden min-w-0 lg:block">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
            {t("workspace.title")}
          </p>

          <h2 className="mt-1 truncate text-xl tracking-wide">{pageTitle}</h2>
        </div>

        {/* Mobile page title */}

        <p className="min-w-0 flex-1 truncate font-display text-sm font-bold uppercase lg:hidden">
          {pageTitle}
        </p>

        {/* Header controls */}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <LanguageToggle className="hidden sm:inline-flex" />
          <ThemeToggle />

          {/* Profile dropdown */}

          <div ref={dropdownRef} className="relative">
            <motion.button
              ref={triggerRef}
              type="button"
              aria-label={t("workspace.accountMenu")}
              aria-expanded={isProfileOpen}
              aria-controls={
                isProfileOpen ? "dashboard-account-panel" : undefined
              }
              onClick={() => {
                closeMobileMenu();
                setIsProfileOpen((previous) => !previous);
              }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              className="
                flex min-h-11
                items-center gap-2
                rounded-sharp
                border border-border
                bg-secondary p-1.5
                transition-colors
                hover:border-accent
                touch-manipulation
                sm:pr-3
              "
            >
              {/* Avatar */}

              <span
                className="
                  flex h-8 w-8 shrink-0
                  items-center justify-center
                  rounded-sharp bg-accent/10
                  font-display text-sm font-bold
                  text-[#C80E0E]
                  dark:text-[#FF4242]
                "
              >
                {initials}
              </span>

              <span className="hidden max-w-28 text-left sm:block">
                <span className="block truncate text-sm font-semibold text-heading">
                  {user?.name || t("common.user")}
                </span>

                <span className="block text-[11px] capitalize text-muted">
                  {t("roles." + user?.role)}
                </span>
              </span>

              <motion.span
                animate={{
                  rotate: isProfileOpen ? 180 : 0,
                }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.2,
                }}
                className="hidden text-muted sm:block"
              >
                <ChevronDown size={16} aria-hidden="true" />
              </motion.span>
            </motion.button>

            <AnimatePresence initial={false}>
              {isProfileOpen && (
                <motion.div
                  id="dashboard-account-panel"
                  initial={
                    shouldReduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: -8,
                          scale: 0.98,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    y: shouldReduceMotion ? 0 : -8,
                  }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.2,
                  }}
                  className="
                    absolute right-0 top-full
                    z-50 mt-3
                    w-64 max-w-[calc(100vw-2rem)]
                    overflow-hidden
                    rounded-sharp
                    border border-border
                    bg-primary shadow-xl
                  "
                >
                  {/* Account information */}

                  <div className="border-b border-border p-4">
                    <p className="wrap-break-word font-semibold text-heading">
                      {user?.name}
                    </p>

                    <p className="mt-1 text-xs text-muted">+91 {user?.phone}</p>

                    <span
                      className="
                        mt-3 inline-flex
                        items-center gap-1.5
                        rounded-sharp
                        bg-accent/10 px-2 py-1
                        text-[11px] font-semibold
                        capitalize text-[#C80E0E]
                        dark:text-[#FF4242]
                      "
                    >
                      <ShieldCheck size={13} />
                      {t("roles." + user?.role)} Account
                    </span>
                  </div>

                  <div className="p-2">
                    <Link
                      to="/"
                      onClick={() => setIsProfileOpen(false)}
                      className="
                        flex min-h-11
                        items-center gap-3
                        rounded-sharp px-3
                        text-sm text-muted
                        hover:bg-secondary
                        hover:text-heading
                      "
                    >
                      <ArrowUpRight size={18} />
                      Back to Website
                    </Link>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-border p-3 sm:hidden">
                    <span className="text-sm font-semibold text-heading">
                      {t("common.language")}
                    </span>

                    <LanguageToggle />
                  </div>

                  {/* Logout */}

                  <div className="border-t border-border p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoading}
                      className="
                        flex min-h-11 w-full
                        items-center gap-3
                        rounded-sharp px-3
                        text-sm font-semibold
                        text-red-700
                        hover:bg-red-50
                        dark:text-red-400
                        dark:hover:bg-red-950/40
                        disabled:opacity-50
                        touch-manipulation
                      "
                    >
                      {isLoading ? (
                        <LoaderCircle
                          size={18}
                          className="motion-safe:animate-spin"
                        />
                      ) : (
                        <LogOut size={18} />
                      )}

                      {t(
  isLoading
    ? "common.signingOut"
    : "common.signOut"
)}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
