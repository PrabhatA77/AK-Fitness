
import { motion, useReducedMotion } from "motion/react";
import { lightLogo, darkLogo } from "../../assets/logos";
import useThemeStore from "../../store/useThemeStore";

const logoSizes = {
  sm: "w-16 sm:w-20",
  md: "w-20 sm:w-28",
  lg: "w-28 sm:w-36",
  xl: "w-40 sm:w-52",
};

const Logo = ({ size = "md", className = "" }) => {
  const theme = useThemeStore((state) => state.theme);
  const shouldReduceMotion = useReducedMotion();

  const sizeClass = logoSizes[size] || logoSizes.md;

  return (
    <motion.div
      role="img"
      aria-label="AK Fitness"
      className={`relative shrink-0 aspect-square ${sizeClass} ${className}`}
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, scale: 0.95 }
      }
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Light Mode Logo */}
      <motion.img
        src={lightLogo}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain select-none"
        initial={false}
        animate={{
          opacity: theme === "light" ? 1 : 0,
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.2,
        }}
      />

      {/* Dark Mode Logo */}
      <motion.img
        src={darkLogo}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain select-none"
        initial={false}
        animate={{
          opacity: theme === "dark" ? 1 : 0,
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.2,
        }}
      />
    </motion.div>
  );
};

export default Logo;
