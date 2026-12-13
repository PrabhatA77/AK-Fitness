
import { useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  Menu,
  X,
  Lock,
  ArrowUpRight,
} from "lucide-react";

import useAuthStore from "../../store/useAuthStore";
import useDashboardStore from "../../store/useDashboardStore";

import {
  getDashboardNav,
  getMobileNav,
} from "../../config/dashboardNav";

const MobileNav = () => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  const role = useAuthStore(
    (state) => state.user?.role
  );

  const isMenuOpen = useDashboardStore(
    (state) => state.isMobileMenuOpen
  );

  const toggleMobileMenu = useDashboardStore(
    (state) => state.toggleMobileMenu
  );

  const closeMobileMenu = useDashboardStore(
    (state) => state.closeMobileMenu
  );

  const menuRef = useRef(null);
  const toggleRef = useRef(null);

  const primaryLinks = getMobileNav(role);

  const secondaryLinks = getDashboardNav(role).filter(
    (item) => !item.mobile
  );

  // Close mobile menu on outside click or Escape

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        closeMobileMenu();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
        toggleRef.current?.focus();
      }
    };

    document.addEventListener(
      "pointerdown",
      handlePointerDown
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isMenuOpen, closeMobileMenu]);

  // Close menu when switching to desktop layout

  useEffect(() => {
    const desktopQuery = window.matchMedia(
      "(min-width: 1024px)"
    );

    const handleResize = (event) => {
      if (event.matches) {
        closeMobileMenu();
      }
    };

    desktopQuery.addEventListener(
      "change",
      handleResize
    );

    return () => {
      desktopQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, [closeMobileMenu]);

  return (
    <div
      ref={menuRef}
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
    >
      {/* More options panel */}

      <AnimatePresence initial={false}>
        {isMenuOpen && (
          <motion.div
            id="dashboard-mobile-more"
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 24 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: shouldReduceMotion ? 0 : 24,
            }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.25,
              ease: "easeOut",
            }}
            className="
              mx-3 mb-2
              max-h-[55dvh]
              overflow-y-auto
              rounded-sharp
              border border-border
              bg-primary p-3
              shadow-xl
            "
          >
            <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
              <h3 className="px-2 text-sm tracking-wide">
                More Options
              </h3>

              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  toggleRef.current?.focus();
                }}
                aria-label="Close more options"
                className="
                  flex h-11 w-11
                  items-center justify-center
                  rounded-sharp
                  text-muted hover:bg-secondary
                "
              >
                <X size={20} />
              </button>
            </div>

            <nav
              aria-label="Additional dashboard navigation"
              className="space-y-1"
            >
              {secondaryLinks.map((item) => {
                const Icon = item.icon;

                const baseClass = `
                  flex min-h-12
                  items-center gap-3
                  rounded-sharp px-3
                  text-sm font-medium
                `;

                if (!item.available) {
                  return (
                    <div
                      key={item.path}
                      aria-disabled="true"
                      className={`${baseClass} text-muted opacity-60`}
                    >
                      <Icon
                        size={20}
                        aria-hidden="true"
                        className="shrink-0"
                      />

                      <span className="flex-1">
                        {t(`nav.${item.label}`)}
                      </span>

                      <Lock
                        size={13}
                        aria-hidden="true"
                      />

                      <span className="text-[10px]">
                        Soon
                      </span>
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={closeMobileMenu}
                    className={({ isActive }) => `
                      ${baseClass}
                      ${
                        isActive
                          ? "bg-accent/10 text-[#C80E0E] dark:text-[#FF4242]"
                          : "text-heading hover:bg-secondary"
                      }
                    `}
                  >
                    <Icon size={20} aria-hidden="true" />

                    {t(`nav.${item.label}`)}
                  </NavLink>
                );
              })}

              <Link
                to="/"
                onClick={closeMobileMenu}
                className="
                  mt-2 flex min-h-12
                  items-center gap-3
                  border-t border-border
                  px-3 pt-2
                  text-sm text-muted
                  hover:text-heading
                "
              >
                <ArrowUpRight size={20} />

                Back to Website
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed bottom navigation */}

      <nav
        aria-label="Mobile dashboard navigation"
        className="
          border-t border-border
          bg-primary/95 backdrop-blur-md
          px-1
          pb-[env(safe-area-inset-bottom)]
        "
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${
              primaryLinks.length + 1
            }, minmax(0, 1fr))`,
          }}
        >
          {primaryLinks.map((item) => {
            const Icon = item.icon;

            const baseClass = `
              relative flex min-h-16
              min-w-0 flex-col
              items-center justify-center
              gap-1 px-1
              text-[10px] font-semibold
              touch-manipulation
            `;

            if (!item.available) {
              return (
                <div
                  key={item.path}
                  aria-disabled="true"
                  title={`${t(`nav.${item.label}`)} — Coming soon`}
                  className={`${baseClass} text-muted opacity-50`}
                >
                  <Icon size={22} aria-hidden="true" />

                  <span className="max-w-full truncate">
                    {t(`nav.${item.label}`)}
                  </span>

                  <span className="sr-only">
                    Coming soon
                  </span>
                </div>
              );
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                onClick={closeMobileMenu}
                className={({ isActive }) => `
                  ${baseClass}
                  ${
                    isActive
                      ? "text-[#C80E0E] dark:text-[#FF4242]"
                      : "text-muted"
                  }
                `}
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId={
                          shouldReduceMotion
                            ? undefined
                            : "mobile-nav-indicator"
                        }
                        className="
                          absolute left-1/4
                          right-1/4 top-0
                          h-0.5 bg-accent
                        "
                      />
                    )}

                    <Icon
                      size={22}
                      strokeWidth={isActive ? 2.3 : 1.8}
                      aria-hidden="true"
                    />

                    <span className="max-w-full truncate">
                      {t(`nav.${item.label}`)}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}

          {/* More button */}

          <motion.button
            ref={toggleRef}
            type="button"
            onClick={toggleMobileMenu}
            aria-label={
              isMenuOpen
                ? "Close more options"
                : "Open more options"
            }
            aria-expanded={isMenuOpen}
            aria-controls={
              isMenuOpen
                ? "dashboard-mobile-more"
                : undefined
            }
            whileTap={
              shouldReduceMotion
                ? undefined
                : { scale: 0.94 }
            }
            className={`
              flex min-h-16 flex-col
              items-center justify-center
              gap-1 text-[10px]
              font-semibold
              touch-manipulation

              ${
                isMenuOpen
                  ? "text-[#C80E0E] dark:text-[#FF4242]"
                  : "text-muted"
              }
            `}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isMenuOpen ? "close" : "menu"}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, scale: 0.8 }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.12,
                }}
              >
                {isMenuOpen ? (
                  <X size={22} aria-hidden="true" />
                ) : (
                  <Menu size={22} aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>

            More
          </motion.button>
        </div>
      </nav>
    </div>
  );
};

export default MobileNav;
