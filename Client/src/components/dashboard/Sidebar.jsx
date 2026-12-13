
import { Link, NavLink } from "react-router-dom";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpRight,
  Lock,
} from "lucide-react";

import Logo from "../common/Logo";

import useAuthStore from "../../store/useAuthStore";
import useDashboardStore from "../../store/useDashboardStore";

import { getDashboardNav } from "../../config/dashboardNav";

import { useTranslation } from "react-i18next";

const Sidebar = () => {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);

  const isCollapsed = useDashboardStore(
    (state) => state.isSidebarCollapsed
  );

  const toggleSidebar = useDashboardStore(
    (state) => state.toggleSidebar
  );

  const shouldReduceMotion = useReducedMotion();

  const navigation = getDashboardNav(user?.role);

  const labelAnimation = {
    initial: shouldReduceMotion
      ? false
      : { opacity: 0, x: -5 },

    animate: {
      opacity: 1,
      x: 0,
    },

    exit: {
      opacity: 0,
    },

    transition: {
      duration: shouldReduceMotion ? 0 : 0.15,
    },
  };

  return (
    <motion.aside
      initial={false}
      animate={{
        width: isCollapsed ? 80 : 256,
      }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.25,
        ease: "easeInOut",
      }}
      className="
        sticky top-0
        hidden h-dvh shrink-0
        flex-col overflow-hidden
        border-r border-border
        bg-secondary
        lg:flex
      "
    >
      {/* Sidebar branding */}

      <div
        className="
          flex min-h-20 shrink-0
          items-center justify-center
          border-b border-border
        "
      >
        <Link
          to="/dashboard"
          aria-label="AK Fitness dashboard"
        >
          <Logo size="sm" />
        </Link>
      </div>

      {/* Collapse control */}

      <div className="flex shrink-0 justify-end px-3 py-3">

        <motion.button
          type="button"
          onClick={toggleSidebar}
          aria-expanded={!isCollapsed}
          aria-label={
            isCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          title={
            isCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          whileTap={
            shouldReduceMotion
              ? undefined
              : { scale: 0.92 }
          }
          className="
            flex h-11 w-11
            items-center justify-center
            rounded-sharp border border-border
            bg-primary text-muted
            transition-colors
            hover:border-accent
            hover:text-heading
          "
        >
          {isCollapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </motion.button>

      </div>

      {/* Workspace label */}

      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.p
            {...labelAnimation}
            className="
              mb-3 px-5
              whitespace-nowrap
              text-[10px] font-semibold
              uppercase tracking-[0.2em]
              text-muted
            "
          >
            {t(
  user?.role === "member"
    ? "workspace.member"
    : "workspace.management"
)}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Navigation */}

      <nav
        aria-label="Dashboard navigation"
        className="
          min-h-0 flex-1
          space-y-1 overflow-y-auto
          overflow-x-hidden px-3
        "
      >
        {navigation.map((item) => {
          const Icon = item.icon;

          const baseClass = `
            relative flex min-h-12
            items-center gap-3
            rounded-sharp px-3
            whitespace-nowrap
            text-sm font-medium
            transition-colors duration-200
            motion-reduce:transition-none
            ${
              isCollapsed
                ? "justify-center"
                : ""
            }
          `;

          const content = (
            <>
              <Icon
                size={20}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
              />

              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.span
                    {...labelAnimation}
                    className="flex-1 overflow-hidden"
                  >
                    {t(`nav.${item.label}`)}
                  </motion.span>
                )}
              </AnimatePresence>
            </>
          );

          // Pages that have not been implemented
          if (!item.available) {
            return (
              <div
                key={item.path}
                title={`${t(`nav.${item.label}`)} — Coming soon`}
                aria-disabled="true"
                className={`
                  ${baseClass}
                  cursor-not-allowed
                  text-muted opacity-60
                `}
              >
                {content}

                {!isCollapsed && (
                  <Lock
                    size={12}
                    className="shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          }

          // Available navigation items
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              title={t(`nav.${item.label}`)}
              aria-label={t(`nav.${item.label}`)}
              className={({ isActive }) => `
                ${baseClass}
                ${
                  isActive
                    ? `
                      bg-accent/10
                      text-[#C80E0E]
                      dark:text-[#FF4242]
                    `
                    : `
                      text-muted
                      hover:bg-primary
                      hover:text-heading
                    `
                }
              `}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="
                        absolute bottom-2
                        left-0 top-2
                        w-0.5 bg-accent
                      "
                    />
                  )}

                  {content}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar footer */}

      <div
        className="
          shrink-0 border-t
          border-border p-3
        "
      >
        <Link
          to="/"
          title="Back to Website"
          aria-label="Back to Website"
          className={`
            flex min-h-11
            items-center gap-3
            rounded-sharp px-3
            text-sm text-muted
            hover:bg-primary
            hover:text-heading
            ${
              isCollapsed
                ? "justify-center"
                : ""
            }
          `}
        >
          <ArrowUpRight
            size={20}
            className="shrink-0"
            aria-hidden="true"
          />

          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.span
                {...labelAnimation}
                className="whitespace-nowrap"
              >
                Back to Website
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
