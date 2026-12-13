
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import { Sun, Moon } from "lucide-react";
import useThemeStore from "../../store/useThemeStore";

import { useTranslation } from "react-i18next";

const ThemeToggle = ({ className = "" }) => {
  const { t } = useTranslation();
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore(
    (state) => state.toggleTheme
  );

  const shouldReduceMotion = useReducedMotion();

  const isDark = theme === "dark";

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      aria-label={
  t(isDark ? "common.lightMode" : "common.darkMode")
}

title={
  t(isDark ? "common.lightMode" : "common.darkMode")
}
      whileTap={
        shouldReduceMotion ? undefined : { scale: 0.9 }
      }
      transition={{ duration: 0.15 }}
      className={`
        relative
        inline-flex
        h-11 w-11
        shrink-0
        items-center justify-center
        overflow-hidden
        rounded-sharp
        border border-border
        bg-secondary
        text-accent
        transition-colors duration-200
        hover:border-accent
        active:bg-primary
        touch-manipulation
        select-none
        ${className}
      `}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={theme}
          className="flex items-center justify-center"
          initial={
            shouldReduceMotion
              ? false
              : {
                  opacity: 0,
                  rotate: -90,
                  scale: 0.6,
                }
          }
          animate={{
            opacity: 1,
            rotate: 0,
            scale: 1,
          }}
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  rotate: 90,
                  scale: 0.6,
                }
          }
          transition={{
            duration: shouldReduceMotion ? 0 : 0.18,
            ease: "easeInOut",
          }}
        >
          {isDark ? (
            <Sun size={21} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Moon size={21} strokeWidth={2} aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
};

export default ThemeToggle;
