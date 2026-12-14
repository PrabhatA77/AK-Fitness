import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import { CreditCard, CalendarX, RefreshCw, Users, Plus } from "lucide-react";
import Button from "../../components/ui/Button";
import StatCard from "../../components/dashboard/StatCard";
import PlanManager from "../../components/memberships/PlanManager";
import MembershipCard from "../../components/memberships/MembershipCard";
import MembershipAssignment from "../../components/memberships/MembershipAssignment";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import membershipService from "../../services/membership.service";
import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const MembershipsPage = () => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const [tab, setTab] = useState("memberships");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [assignment, setAssignment] = useState(null);
  const [message, setMessage] = useState("");
  const loadMemberships = useCallback(
    (signal) =>
      membershipService.getMemberships({ status, page, limit: 10 }, signal),
    [status, page],
  );
  const listQuery = useMembershipQuery(loadMemberships, revision);
  const statsQuery = useMembershipQuery(membershipService.getStats, revision);
  const plansQuery = useMembershipQuery(membershipService.getPlans, revision);
  const stats = statsQuery.data;
  const plans = plansQuery.data ?? [];
  const memberships = listQuery.data?.memberships ?? [];
  const pagination = listQuery.data?.pagination;
  const reload = () => setRevision((previous) => previous + 1);
  const handleSuccess = (key) => {
    setMessage(key);
    setAssignment(null);
    setStatus("all");
    setPage(1);
    reload();
  };
  const reveal = shouldReduceMotion ? reducedMotionVariants : fadeUp;
  const statistics = [
    {
      title: "dashboard.activeMemberships",
      icon: CreditCard,
      value: stats?.activeMemberships,
    },
    {
      title: "memberships.expired",
      icon: CalendarX,
      value: stats?.expiredMemberships,
    },
    {
      title: "memberships.upcoming",
      icon: RefreshCw,
      value: stats?.upcomingRenewals,
    },
    { title: "memberships.total", icon: Users, value: stats?.totalMemberships },
  ];
  return (
    <motion.div
      variants={shouldReduceMotion ? reducedMotionVariants : staggerContainer}
      initial={shouldReduceMotion ? false : "hidden"}
      animate="visible"
      className="space-y-6"
    >
      <motion.section
        variants={reveal}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-accent">
            {t("memberships.management")}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl">{t("nav.Memberships")}</h1>
          <p className="mt-2 text-sm text-muted">{t("memberships.intro")}</p>
        </div>
        <Button
          leftIcon={Plus}
          disabled={
            Boolean(assignment) ||
            plansQuery.isLoading ||
            Boolean(plansQuery.error)
          }
          onClick={() => {
            setTab("memberships");
            setMessage("");
            setAssignment({ member: null });
          }}
        >
          {t("memberships.assignPlan")}
        </Button>
      </motion.section>
      <motion.section
        variants={reveal}
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {statistics.map((item) => (
          <StatCard
            key={item.title}
            title={t(item.title)}
            icon={item.icon}
            value={item.value ?? "—"}
            isLoading={statsQuery.isLoading}
          />
        ))}
      </motion.section>
      {statsQuery.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {statsQuery.error}
        </p>
      )}
      {plansQuery.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {plansQuery.error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="rounded-sharp border border-green-600/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400"
        >
          {t(message)}
        </p>
      )}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          ["memberships", "nav.Memberships"],
          ["plans", "memberships.plans"],
        ].map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={tab === value ? "primary" : "secondary"}
            aria-pressed={tab === value}
            disabled={Boolean(assignment)}
            onClick={() => {
              setMessage("");
              setTab(value);
            }}
          >
            {t(label)}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          leftIcon={RefreshCw}
          disabled={Boolean(assignment)}
          onClick={reload}
        >
          {t("common.refresh")}
        </Button>
      </div>
      {tab === "plans" ? (
        <PlanManager
          plans={plans}
          isLoading={plansQuery.isLoading}
          onRefresh={reload}
        />
      ) : (
        <>
          {assignment && (
            <MembershipAssignment
              key={assignment.member?.id ?? "new"}
              plans={plans}
              initialMember={assignment.member}
              onSuccess={handleSuccess}
              onClose={() => setAssignment(null)}
            />
          )}
          <label className="block text-sm font-semibold">
            {t("memberships.filter")}
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="mt-2 block min-h-12 w-full rounded-sharp border border-border bg-secondary px-3 text-heading outline-none focus:border-accent sm:w-64"
            >
              <option value="all">{t("memberships.all")}</option>
              <option value="active">{t("dashboard.activeMemberships")}</option>
              <option value="expired">{t("memberships.expired")}</option>
              <option value="upcoming">{t("memberships.upcoming")}</option>
            </select>
          </label>
          {listQuery.isLoading ? (
            <div role="status" className="grid gap-4 xl:grid-cols-2">
              <span className="sr-only">{t("memberships.loading")}</span>
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="h-64 rounded-sharp border border-border bg-secondary motion-safe:animate-pulse"
                />
              ))}
            </div>
          ) : listQuery.error ? (
            <div className="space-y-3">
              <p
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
              >
                {listQuery.error}
              </p>
              <Button variant="outline" onClick={reload}>
                {t("common.tryAgain")}
              </Button>
            </div>
          ) : memberships.length === 0 ? (
            <div className="rounded-sharp border border-border bg-secondary p-10 text-center">
              <CreditCard size={40} className="mx-auto text-muted" />
              <h2 className="mt-4 text-xl">{t("memberships.noneFound")}</h2>
              <p className="mt-2 text-sm text-muted">
                {t("memberships.noneHint")}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {memberships.map((membership) => (
                <article
                  key={membership.id}
                  className="min-w-0 space-y-3 rounded-sharp border border-border bg-secondary p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="wrap-break-word text-lg">
                        {membership.member.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        +91 {membership.member.phone}
                      </p>
                      {!membership.member.isActive && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {t("members.inactiveAccount")}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={RefreshCw}
                      disabled={
                        Boolean(assignment) ||
                        Boolean(membership.upcomingPeriod) ||
                        !membership.member.isActive ||
                        plansQuery.isLoading ||
                        Boolean(plansQuery.error)
                      }
                      onClick={() => {
                        setMessage("");
                        setAssignment({
                          member: {
                            id: membership.userId,
                            ...membership.member,
                          },
                        });
                        window.scrollTo({ top: 0 });
                      }}
                    >
                      {t("memberships.renew")}
                    </Button>
                  </div>
                  <MembershipCard membership={membership} />
                </article>
              ))}
            </div>
          )}
          {!listQuery.isLoading && pagination && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted">
                {t("memberships.found", { count: pagination.total })}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  {t("common.previous")}
                </Button>
                <span className="text-sm tabular-nums">
                  {page} / {Math.max(1, pagination.totalPages)}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t("common.next")}
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
};
export default MembershipsPage;
