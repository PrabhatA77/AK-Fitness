
import { motion, useReducedMotion } from "motion/react";
import { LoaderCircle } from "lucide-react";

import Logo from "./Logo";

const PageLoader = ({
  message = "Loading...",
  fullScreen = true,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        flex flex-col
        items-center justify-center
        gap-5 bg-primary px-4
        ${fullScreen ? "min-h-svh" : "min-h-64"}
      `}
    >
      <Logo size="lg" />

      <motion.div
        animate={
          shouldReduceMotion
            ? { rotate: 0 }
            : { rotate: 360 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : {
                duration: 1,
                repeat: Infinity,
                ease: "linear",
              }
        }
      >
        <LoaderCircle
          size={36}
          strokeWidth={2}
          className="text-accent"
          aria-hidden="true"
        />
      </motion.div>

      <p className="text-center text-sm font-medium text-muted">
        {message}
      </p>
    </div>
  );
};

export default PageLoader;
