
import { motion, useReducedMotion } from "motion/react";
import { LoaderCircle } from "lucide-react";

const variants = {
  primary: `
    bg-[#C80E0E] text-white
    hover:bg-[#B00C0C]
    border border-transparent
  `,

  secondary: `
    bg-secondary text-heading
    border border-border
    hover:border-accent
  `,

  outline: `
    bg-transparent
    text-[#C80E0E] dark:text-[#FF4242]
    border border-accent
    hover:bg-accent/10
  `,

  ghost: `
    bg-transparent text-heading
    border border-transparent
    hover:bg-secondary
  `,

  danger: `
    bg-red-100 text-red-800
    border border-red-200
    hover:bg-red-200
    dark:bg-red-950 dark:text-red-300
    dark:border-red-800
    dark:hover:bg-red-900
  `,
};

const sizes = {
  sm: "min-h-11 px-3 py-2 text-xs",
  md: "min-h-12 px-5 py-3 text-sm",
  lg: "min-h-14 px-6 py-4 text-base",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  isLoading = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  loadingText = "Please wait...",
  className = "",
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();

  const isDisabled = disabled || isLoading;

  const variantClass = variants[variant] || variants.primary;
  const sizeClass = sizes[size] || sizes.md;

  return (
    <motion.button
      {...props}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading}
      whileTap={
        isDisabled || shouldReduceMotion
          ? undefined
          : { scale: 0.97 }
      }
      transition={{
        duration: shouldReduceMotion ? 0 : 0.15,
        ease: "easeOut",
      }}
      className={`
        relative
        inline-flex
        items-center justify-center
        gap-2
        rounded-sharp
        font-display font-bold
        uppercase tracking-wider
        transition-colors duration-200
        motion-reduce:transition-none
        touch-manipulation
        select-none
        disabled:opacity-50
        disabled:cursor-not-allowed
        ${variantClass}
        ${sizeClass}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
    >
      {isLoading ? (
        <>
          <LoaderCircle
            size={18}
            className="animate-spin motion-reduce:animate-none shrink-0"
            aria-hidden="true"
          />

          <span>{loadingText}</span>
        </>
      ) : (
        <>
          {LeftIcon && (
            <LeftIcon
              size={18}
              className="shrink-0"
              aria-hidden="true"
            />
          )}

          <span>{children}</span>

          {RightIcon && (
            <RightIcon
              size={18}
              className="shrink-0"
              aria-hidden="true"
            />
          )}
        </>
      )}
    </motion.button>
  );
};

export default Button;
