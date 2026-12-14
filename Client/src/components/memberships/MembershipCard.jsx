import { motion, useReducedMotion } from "motion/react";
import { CreditCard, CalendarClock } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  formatCurrency,
  getPaymentStatusColor,
  getPaidPercentage,
} from "../../utils/paymentUtils";

const MembershipCard = ({ membership, isLoading = false, error = null }) => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const formatDate = (value) => {
    if (!value || Number.isNaN(new Date(value).getTime())) return "—";
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(new Date(value));
  };
  const formatPrice = (paise) => formatCurrency(paise, locale);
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
        (new Date(period.endDate) - new Date(period.startDate)) / 86400000,
      )
    : 1;
  const progress =
    status === "active"
      ? Math.min(
          100,
          Math.max(0, ((period?.remainingDays ?? 0) / totalDays) * 100),
        )
      : 0;
  const paidPercentage = period?.paymentStatus
    ? getPaidPercentage(period.priceInPaise, period.paidInPaise)
    : 0;
  const progressBar = (percent, label, color, duration) => (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className="h-2 overflow-hidden rounded-full bg-border"
    >
      <motion.div
        initial={{ width: shouldReduceMotion ? `${percent}%` : 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: shouldReduceMotion ? 0 : duration }}
        className={`h-full ${color}`}
      />
    </div>
  );
  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
      aria-busy={isLoading}
      className="relative isolate overflow-hidden rounded-sharp border border-accent/30 bg-secondary p-5 sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(242,22,22,0.15),transparent_65%)]"
      />
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-sharp bg-accent/10 text-accent">
          <CreditCard size={25} aria-hidden="true" />
        </div>
        {!isLoading && !error && (
          <span className={`text-xs font-bold uppercase ${statusColor}`}>
            {status === "none"
              ? t("membershipCard.noPlan")
              : t(`membershipStatus.${status}`, { defaultValue: status })}
          </span>
        )}
      </div>
      {isLoading ? (
        <div role="status" className="mt-5 space-y-4">
          <span className="sr-only">{t("membershipCard.loading")}</span>
          <div className="h-7 w-2/3 bg-border motion-safe:animate-pulse" />
          <div className="h-4 w-1/2 bg-border motion-safe:animate-pulse" />
          <div className="h-2 w-full bg-border motion-safe:animate-pulse" />
        </div>
      ) : error ? (
        <p role="alert" className="mt-5 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      ) : !period ? (
        <>
          <h2 className="mt-5 text-xl sm:text-2xl">
            {t("membershipCard.notAssigned")}
          </h2>
          <p className="mt-3 text-sm text-muted">
            {t("membershipCard.contactStaff")}
          </p>
        </>
      ) : (
        <>
          <p className="mt-5 text-xs uppercase tracking-widest text-muted">
            {t(
              status === "active"
                ? "membershipCard.currentPlan"
                : "membershipCard.latestPlan",
            )}
          </p>
          <h2 className="mt-2 wrap-break-word text-2xl sm:text-3xl">
            {period.planName}
          </h2>
          {status === "active" && (
            <>
              <p className="mt-5 font-display text-3xl font-bold text-accent">
                {t("membershipCard.days", { count: period.remainingDays ?? 0 })}
              </p>
              <p className="mt-1 text-xs text-muted">
                {t("membershipCard.remaining")}
              </p>
              <div className="mt-4">
                {progressBar(
                  progress,
                  t("membershipCard.remainingAria"),
                  "bg-accent",
                  0.7,
                )}
              </div>
            </>
          )}
          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4">
            {[
              ["startDate", formatDate(period.startDate)],
              ["expiresOn", formatDate(period.endDate)],
              ["planPrice", formatPrice(period.priceInPaise)],
              [
                "duration",
                t("membershipCard.months", { count: period.durationMonths }),
              ],
            ].map(([key, value]) => (
              <div key={key}>
                <p className="text-xs text-muted">
                  {t(`membershipCard.${key}`)}
                </p>
                <p className="mt-1 text-sm font-semibold">{value}</p>
              </div>
            ))}
          </div>
          {period.paymentStatus && (
            <div className="mt-5 space-y-4 border-t border-border pt-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm tracking-wide">
                  {t("membershipCard.paymentStatus")}
                </h3>
                <span
                  className={`text-xs font-bold uppercase ${getPaymentStatusColor(period.paymentStatus)}`}
                >
                  {t(`paymentStatus.${period.paymentStatus}`, {
                    defaultValue: period.paymentStatus,
                  })}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted">
                    {t("membershipCard.amountPaid")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-green-700 dark:text-green-400">
                    {formatPrice(period.paidInPaise)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">
                    {t("membershipCard.outstanding")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-accent">
                    {formatPrice(period.dueInPaise)}
                  </p>
                </div>
              </div>
              {progressBar(
                paidPercentage,
                t("membershipCard.paidAria"),
                "bg-green-600",
                0.6,
              )}
            </div>
          )}
          {membership.upcomingPeriod && (
            <div className="mt-5 flex gap-3 rounded-sharp border border-border bg-primary p-3">
              <CalendarClock
                size={20}
                className="shrink-0 text-accent"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold">
                  {t("membershipCard.upcomingRenewal")}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {t("membershipCard.renewalStarts", {
                    plan: membership.upcomingPeriod.planName,
                    date: formatDate(membership.upcomingPeriod.startDate),
                  })}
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
