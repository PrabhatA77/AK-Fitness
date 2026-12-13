import { motion, useReducedMotion } from "motion/react";
import { CreditCard, CalendarClock } from "lucide-react";
import {
  getPaymentStatusColor,
  getPaidPercentage,
} from "../../utils/paymentUtils";

const formatDate = (value) => {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
};

const formatPrice = (paise) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);

const MembershipCard = ({
  membership,
  isLoading = false,
  error = null,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const period =
    membership?.currentPeriod ??
    membership?.upcomingPeriod ??
    membership?.latestPeriod;

  const status = membership?.status ?? "none";

  const statusColor =
    status === "active"
      ? "text-green-700 dark:text-green-400"
      : status === "expired"
        ? "text-red-700 dark:text-red-400"
        : "text-muted";

  const totalDays = period
    ? Math.max(
        1,
        (new Date(period.endDate) -
          new Date(period.startDate)) /
          86400000
      )
    : 1;

  const progress =
    status === "active"
      ? Math.min(
          100,
          Math.max(
            0,
            ((period?.remainingDays ?? 0) / totalDays) * 100
          )
        )
      : 0;

  return (
    <motion.article
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, y: 10 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.25,
      }}
      aria-busy={isLoading}
      className="
        relative isolate overflow-hidden
        rounded-sharp border border-accent/30
        bg-secondary p-5 sm:p-7
      "
    >
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          bg-[radial-gradient(ellipse_at_top_right,rgba(242,22,22,0.15),transparent_65%)]
        "
      />

      <div className="flex items-center justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-sharp bg-accent/10 text-accent">
          <CreditCard size={25} />
        </div>

        {!isLoading && !error && (
          <span
            className={`text-xs font-bold uppercase ${statusColor}`}
          >
            {status === "none" ? "No Plan" : status}
          </span>
        )}
      </div>

      {isLoading ? (
        <div role="status" className="mt-5 space-y-4">
          <span className="sr-only">
            Loading membership...
          </span>

          <div className="h-7 w-2/3 bg-border motion-safe:animate-pulse" />
          <div className="h-4 w-1/2 bg-border motion-safe:animate-pulse" />
          <div className="h-2 w-full bg-border motion-safe:animate-pulse" />
        </div>
      ) : error ? (
        <p
          role="alert"
          className="mt-5 text-sm text-red-700 dark:text-red-400"
        >
          {error}
        </p>
      ) : !period ? (
        <>
          <h2 className="mt-5 text-xl sm:text-2xl">
            No Membership Assigned
          </h2>

          <p className="mt-3 text-sm text-muted">
            Contact AK Fitness staff to activate a
            membership plan.
          </p>
        </>
      ) : (
        <>
          <p className="mt-5 text-xs uppercase tracking-widest text-muted">
            {status === "active"
              ? "Current Plan"
              : "Latest Membership Plan"}
          </p>

          <h2 className="mt-2 wrap-break-word text-2xl sm:text-3xl">
            {period.planName}
          </h2>

          {status === "active" && (
            <>
              <p className="mt-5 font-display text-3xl font-bold text-accent">
                {period.remainingDays} Days
              </p>

              <p className="mt-1 text-xs text-muted">
                Remaining membership
              </p>

              <div
                role="progressbar"
                aria-label="Membership time remaining"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                className="mt-4 h-2 overflow-hidden rounded-full bg-border"
              >
                <motion.div
                  initial={{
                    width: shouldReduceMotion
                      ? `${progress}%`
                      : 0,
                  }}
                  animate={{ width: `${progress}%` }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.7,
                  }}
                  className="h-full bg-accent"
                />
              </div>
            </>
          )}

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4">
            <div>
              <p className="text-xs text-muted">Start Date</p>
              <p className="mt-1 text-sm font-semibold">
                {formatDate(period.startDate)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Expires On</p>
              <p className="mt-1 text-sm font-semibold">
                {formatDate(period.endDate)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Plan Price</p>
              <p className="mt-1 text-sm font-semibold">
                {formatPrice(period.priceInPaise)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Duration</p>
              <p className="mt-1 text-sm font-semibold">
                {period.durationMonths} month(s)
              </p>
            </div>
          </div>

          {period.paymentStatus && (
  <div className="mt-5 space-y-4 border-t border-border pt-5">
    <div className="flex items-center justify-between gap-3">
      <h3 className="text-sm tracking-wide">
        Payment Status
      </h3>

      <span
        className={`
          text-xs font-bold uppercase
          ${getPaymentStatusColor(period.paymentStatus)}
        `}
      >
        {period.paymentStatus}
      </span>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="text-xs text-muted">
          Amount Paid
        </p>

        <p className="mt-1 text-sm font-bold text-green-700 dark:text-green-400">
          {formatPrice(period.paidInPaise)}
        </p>
      </div>

      <div>
        <p className="text-xs text-muted">
          Outstanding Balance
        </p>

        <p className="mt-1 text-sm font-bold text-accent">
          {formatPrice(period.dueInPaise)}
        </p>
      </div>
    </div>

    <div
      role="progressbar"
      aria-label="Membership amount paid"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(
        getPaidPercentage(
          period.priceInPaise,
          period.paidInPaise
        )
      )}
      className="h-2 overflow-hidden rounded-full bg-border"
    >
      <motion.div
        initial={{
          width: shouldReduceMotion
            ? `${getPaidPercentage(
                period.priceInPaise,
                period.paidInPaise
              )}%`
            : 0,
        }}
        animate={{
          width: `${getPaidPercentage(
            period.priceInPaise,
            period.paidInPaise
          )}%`,
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.6,
        }}
        className="h-full bg-green-600"
      />
    </div>
  </div>
)}

          {membership.upcomingPeriod && (
            <div className="mt-5 flex gap-3 rounded-sharp border border-border bg-primary p-3">
              <CalendarClock
                size={20}
                className="shrink-0 text-accent"
              />

              <div>
                <p className="text-sm font-semibold">
                  Upcoming Renewal
                </p>

                <p className="mt-1 text-xs text-muted">
                  {membership.upcomingPeriod.planName}
                  {" · Starts "}
                  {formatDate(
                    membership.upcomingPeriod.startDate
                  )}
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </motion.article>
  );
};

export default MembershipCard;