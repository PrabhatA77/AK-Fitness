
import { useId, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import { Eye, EyeOff, AlertCircle } from "lucide-react";

const Input = ({
  label,
  type = "text",
  id,
  error,
  helperText,
  leftIcon: LeftIcon,
  className = "",
  disabled = false,
  required = false,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;

  const [showPassword, setShowPassword] = useState(false);

  const shouldReduceMotion = useReducedMotion();

  const isPassword = type === "password";

  const inputType = isPassword
    ? showPassword
      ? "text"
      : "password"
    : type;

  const descriptionId = error
    ? `${inputId}-error`
    : helperText
      ? `${inputId}-helper`
      : undefined;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-2 block text-sm font-semibold text-heading"
        >
          {label}

          {required && (
            <span className="ml-1 text-accent">*</span>
          )}
        </label>
      )}

      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            size={19}
            aria-hidden="true"
            className="
              pointer-events-none
              absolute left-3 top-1/2
              -translate-y-1/2 text-muted
            "
          />
        )}

        <input
          {...props}
          id={inputId}
          type={inputType}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionId}
          className={`
            w-full min-h-13
            rounded-sharp
            border bg-secondary
            px-4 py-3
            text-base text-heading
            placeholder:text-muted/70
            outline-none
            transition-colors duration-200
            motion-reduce:transition-none
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-accent/30
            disabled:cursor-not-allowed
            disabled:opacity-50

            ${LeftIcon ? "pl-11" : ""}
            ${isPassword ? "pr-14" : ""}

            ${
              error
                ? "border-red-500 focus:border-red-500"
                : "border-border focus:border-accent"
            }
          `}
        />

        {isPassword && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
            className="
              absolute right-1 top-1/2
              -translate-y-1/2
              flex h-11 w-11
              items-center justify-center
              text-muted hover:text-heading
              touch-manipulation
              disabled:opacity-50
            "
          >
            {showPassword ? (
              <EyeOff size={19} aria-hidden="true" />
            ) : (
              <Eye size={19} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            key="error"
            id={`${inputId}-error`}
            role="alert"
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: -4 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.2,
            }}
            className="
              mt-2 flex items-center gap-1.5
              text-xs text-red-700 dark:text-red-400
            "
          >
            <AlertCircle
              size={14}
              className="shrink-0"
              aria-hidden="true"
            />

            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {!error && helperText && (
        <p
          id={`${inputId}-helper`}
          className="mt-2 text-xs text-muted"
        >
          {helperText}
        </p>
      )}
    </div>
  );
};

export default Input;
