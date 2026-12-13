
import { motion, useReducedMotion } from "motion/react";

import {
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

import {
  fadeUp,
  reducedMotionVariants,
} from "../../utils/animations";

const StatCard = ({
  title,
  value = "—",
  icon: Icon,
  description,
  trend,
  trendDirection = "neutral",
  isLoading = false,
  onClick,
  className = "",
}) => {
  const shouldReduceMotion = useReducedMotion();

  const isClickable =
    typeof onClick === "function" && !isLoading;

  const TrendIcon =
    trendDirection === "up"
      ? TrendingUp
      : trendDirection === "down"
        ? TrendingDown
        : Minus;

  const trendColor =
    trendDirection === "up"
      ? "text-green-700 dark:text-green-400"
      : trendDirection === "down"
        ? "text-red-700 dark:text-red-400"
        : "text-muted";

  const Component = isClickable
    ? motion.button
    : motion.article;

  return (
    <Component
      variants={
        shouldReduceMotion
          ? reducedMotionVariants
          : fadeUp
      }
      whileHover={
        shouldReduceMotion
          ? undefined
          : { y: -3 }
      }
      whileTap={
        isClickable && !shouldReduceMotion
          ? { scale: 0.98 }
          : undefined
      }
      transition={{ duration: 0.2 }}
      {...(isClickable
        ? {
            type: "button",
            onClick,
          }
        : {})}
      aria-busy={isLoading}
      className={`
        group relative min-w-0
        overflow-hidden rounded-sharp
        border border-border
        bg-secondary
        p-4 text-left
        transition-colors duration-200
        motion-reduce:transition-none
        hover:border-accent/40
        sm:p-5

        ${isClickable ? "cursor-pointer touch-manipulation" : ""}
        ${className}
      `}
    >
      {/* Decorative accent */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -right-8 -top-8
          h-28 w-28 rounded-full
          bg-accent/5 blur-2xl
        "
      />

      <div className="relative">

        {/* Card header */}

        <div className="flex items-start justify-between gap-2">

          {Icon && (
            <div
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-sharp
                bg-accent/10 text-accent
                sm:h-12 sm:w-12
              "
            >
              <Icon
                size={23}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </div>
          )}

          {!isLoading && trend && (
            <span
              className={`
                inline-flex items-center gap-1
                text-[10px] font-semibold
                sm:text-xs
                ${trendColor}
              `}
            >
              <TrendIcon
                size={14}
                aria-hidden="true"
              />

              {trend}
            </span>
          )}

        </div>

        {/* Title */}

        <h3 className="mt-4 text-xs leading-relaxed tracking-wide text-muted sm:text-sm">
          {title}
        </h3>

        {/* Value */}

        {isLoading ? (
          <div
            aria-hidden="true"
            className="
              mt-3 h-9 w-24
              rounded-sharp bg-border
              motion-safe:animate-pulse
            "
          />
        ) : (
          <p
            className="
              mt-2 wrap-break-word
              font-display text-2xl
              font-bold leading-tight
              tabular-nums text-heading
              sm:text-3xl
            "
          >
            {value}
          </p>
        )}

        {/* Description */}

        {description && (
          <p className="mt-2 text-[11px] leading-relaxed text-muted sm:text-xs">
            {description}
          </p>
        )}

      </div>
    </Component>
  );
};

export default StatCard;
