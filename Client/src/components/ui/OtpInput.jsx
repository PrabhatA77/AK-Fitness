
import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const OtpInput = ({
  value = "",
  onChange,
  length = 6,
  disabled = false,
  error = false,
  autoFocus = false,
}) => {
  const inputId = useId();

  const [isFocused, setIsFocused] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleChange = (event) => {
    const cleanValue = event.target.value
      .replace(/\D/g, "")
      .slice(0, length);

    onChange(cleanValue);
  };

  const activeIndex = Math.min(
    value.length,
    length - 1
  );

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="mb-3 block text-sm font-semibold text-heading"
      >
        Verification Code
      </label>

      <div className="relative">
        {/* Actual input for keyboard and SMS autofill */}

        <input
          id={inputId}
          name="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={`[0-9]{${length}}`}
          maxLength={length}
          value={value}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          autoFocus={autoFocus}
          aria-invalid={Boolean(error)}
          required
          className="
            absolute inset-0 z-10
            h-full w-full
            cursor-text opacity-0
            text-base
            disabled:cursor-not-allowed
          "
        />

        {/* Visual OTP boxes */}

        <div
          aria-hidden="true"
          className="grid gap-2 sm:gap-3"
          style={{
            gridTemplateColumns:
              `repeat(${length}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length }, (_, index) => {
            const digit = value[index];

            const isActive =
              isFocused &&
              index === activeIndex &&
              !disabled;

            return (
              <motion.div
                key={index}
                animate={{
                  scale:
                    isActive && !shouldReduceMotion
                      ? 1.04
                      : 1,
                }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.15,
                }}
                className={`
                  flex h-13 min-w-0
                  items-center justify-center
                  rounded-sharp border
                  bg-secondary
                  font-display text-2xl font-bold
                  text-heading
                  transition-colors duration-200
                  motion-reduce:transition-none
                  sm:h-16 sm:text-3xl

                  ${
                    error
                      ? "border-red-500"
                      : isActive
                        ? "border-accent ring-2 ring-accent/20"
                        : digit
                          ? "border-accent/50"
                          : "border-border"
                  }

                  ${disabled ? "opacity-50" : ""}
                `}
              >
                {digit ? (
                  <motion.span
                    key={digit}
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, scale: 0.8 }
                    }
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    transition={{
                      duration: shouldReduceMotion
                        ? 0
                        : 0.15,
                    }}
                  >
                    {digit}
                  </motion.span>
                ) : isActive ? (
                  <span
                    className="
                      h-6 w-0.5 bg-accent
                      motion-safe:animate-pulse
                    "
                  />
                ) : (
                  <span className="text-muted/40">
                    –
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OtpInput;
