import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import { History, RefreshCw, CreditCard } from "lucide-react";
import Button from "../../components/ui/Button";
import MembershipCard from "../../components/memberships/MembershipCard";
import PlanManager from "../../components/memberships/PlanManager";
import membershipService from "../../services/membership.service";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import { formatCurrency } from "../../utils/paymentUtils";
import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const formatDate = (value, locale) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return "—";
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
};
const MyMembershipPage = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const shouldReduceMotion = useReducedMotion();
  const [revision, setRevision] = useState(0);
  const membershipQuery = useMembershipQuery(
    membershipService.getMyMembership,
    revision,
  );
  const plansQuery = useMembershipQuery(membershipService.getPlans, revision);
  const membership = membershipQuery.data;
  const history = membership?.history ?? [];
  const reveal = shouldReduceMotion ? reducedMotionVariants : fadeUp;
  const reload = () => setRevision((previous) => previous + 1);
  return (
    <motion.div
      variants={shouldReduceMotion ? reducedMotionVariants : staggerContainer}
      initial={shouldReduceMotion ? false : "hidden"}
      animate="visible"
      className="space-y-6 sm:space-y-8"
    >
      <motion.section
        variants={reveal}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-accent">
            {t("memberships.fitnessJourney")}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl">
            {t("dashboard.myMembership")}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {t("memberships.personalIntro")}
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          leftIcon={RefreshCw}
          disabled={membershipQuery.isLoading || plansQuery.isLoading}
          onClick={reload}
        >
          {t("common.refresh")}
        </Button>
      </motion.section>
      <motion.section variants={reveal}>
        <MembershipCard
          membership={membership}
          isLoading={membershipQuery.isLoading}
          error={membershipQuery.error}
        />
      </motion.section>
      <motion.section
        variants={reveal}
        className="rounded-sharp border border-border bg-secondary p-4 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <History size={23} className="text-accent" />
          <h2 className="text-lg sm:text-xl">{t("memberships.history")}</h2>
        </div>
        {membershipQuery.isLoading ? (
          <div role="status" className="mt-5 space-y-3">
            <span className="sr-only">{t("memberships.loadingHistory")}</span>
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-20 rounded-sharp bg-border motion-safe:animate-pulse"
              />
            ))}
          </div>
        ) : membershipQuery.error ? (
          <p className="mt-5 text-sm text-muted">
            {t("memberships.historyError")}
          </p>
        ) : history.length === 0 ? (
          <div className="py-10 text-center">
            <CreditCard size={36} className="mx-auto text-muted" />
            <p className="mt-4 text-sm text-muted">
              {t("memberships.noHistory")}
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {history.map((period) => (
              <article
                key={period.id}
                className="flex flex-wrap items-center gap-3 rounded-sharp border border-border bg-primary p-3 sm:p-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sharp bg-accent/10 text-accent">
                  <CreditCard size={21} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="wrap-break-word text-sm font-semibold">
                    {period.planName}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {formatDate(period.startDate, locale)}
                    {" – "}
                    {formatDate(period.endDate, locale)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {t("membershipCard.months", {
                      count: period.durationMonths,
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-sm font-bold">
                    {formatCurrency(period.priceInPaise, locale)}
                  </p>
                  <p
                    className={`mt-1 text-xs font-semibold capitalize ${period.status === "active" ? "text-green-700 dark:text-green-400" : period.status === "expired" ? "text-red-700 dark:text-red-400" : "text-muted"}`}
                  >
                    {t(`membershipStatus.${period.status}`, {
                      defaultValue: period.status,
                    })}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </motion.section>
      <motion.section variants={reveal}>
        {plansQuery.error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {plansQuery.error}
          </p>
        ) : (
          <PlanManager
            plans={plansQuery.data ?? []}
            isLoading={plansQuery.isLoading}
            onRefresh={reload}
          />
        )}
        <p className="mt-4 text-xs text-muted">
          {t("memberships.purchaseHint")}
        </p>
      </motion.section>
    </motion.div>
  );
};
export default MyMembershipPage;
