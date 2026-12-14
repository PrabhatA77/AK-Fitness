import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import {
  Users,
  CreditCard,
  CalendarCheck,
  CalendarDays,
  Wallet,
  UserRoundPlus,
  Activity,
  ShieldCheck,
  RefreshCw,
  UserRound,
} from "lucide-react";
import StatCard from "../../components/dashboard/StatCard";
import Button from "../../components/ui/Button";
import useAuthStore from "../../store/useAuthStore";
import useMemberStore from "../../store/useMemberStore";
import membershipService from "../../services/membership.service";
import attendanceService from "../../services/attendance.service";
import paymentService from "../../services/payment.service";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import { formatCurrency } from "../../utils/paymentUtils";
import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const skipPaymentStats = async () => null;
const statistics = [
  {
    id: "totalMembers",
    description: "registeredMembers",
    icon: Users,
    roles: ["owner", "staff"],
  },
  {
    id: "activeMemberships",
    description: "subscriptions",
    icon: CreditCard,
    roles: ["owner", "staff"],
  },
  {
    id: "todayAttendance",
    description: "dailyCheckIns",
    icon: CalendarCheck,
    roles: ["owner", "staff"],
  },
  {
    id: "monthlyRevenue",
    description: "monthCollections",
    icon: Wallet,
    roles: ["owner"],
  },
];
const quickActions = [
  {
    id: "addMember",
    description: "addMemberDescription",
    icon: UserRoundPlus,
    to: "/dashboard/members?add=1",
  },
  {
    id: "recordAttendance",
    description: "attendanceDescription",
    icon: CalendarCheck,
    to: "/dashboard/attendance?check-in=1",
  },
  {
    id: "recordPayment",
    description: "paymentDescription",
    icon: Wallet,
    to: "/dashboard/payments",
  },
];
const DashboardPage = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const shouldReduceMotion = useReducedMotion();
  const user = useAuthStore((state) => state.user);
  const fetchUser = useAuthStore((state) => state.fetchUser);
  const isLoading = useAuthStore((state) => state.isLoading);
  const stats = useMemberStore((state) => state.stats);
  const isStatsLoading = useMemberStore((state) => state.isStatsLoading);
  const statsError = useMemberStore((state) => state.statsError);
  const fetchStats = useMemberStore((state) => state.fetchStats);
  const membershipStatsQuery = useMembershipQuery(membershipService.getStats);
  const attendanceStatsQuery = useMembershipQuery(attendanceService.getStats);
  const paymentStatsQuery = useMembershipQuery(
    user?.role === "owner" ? paymentService.getStats : skipPaymentStats,
  );
  useEffect(() => {
    const controller = new AbortController();
    fetchStats(controller.signal);
    return () => controller.abort();
  }, [fetchStats]);
  const [isChecking, setIsChecking] = useState(false);
  const [sessionStatus, setSessionStatus] = useState("");
  const role = user?.role;
  const visibleStats = statistics.filter((item) => item.roles.includes(role));
  const reveal = shouldReduceMotion ? reducedMotionVariants : fadeUp;
  const container = shouldReduceMotion
    ? reducedMotionVariants
    : staggerContainer;
  const currentDate = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const firstName = user?.name?.trim().split(/\s+/)[0] || t("common.user");
  const values = {
    totalMembers: stats?.totalMembers ?? "—",
    activeMemberships: membershipStatsQuery.data?.activeMemberships ?? "—",
    todayAttendance: attendanceStatsQuery.data?.todayCheckIns ?? "—",
    monthlyRevenue: formatCurrency(
      paymentStatsQuery.data?.monthlyRevenueInPaise,
      locale,
    ),
  };
  const loading = {
    totalMembers: isStatsLoading,
    activeMemberships: membershipStatsQuery.isLoading,
    todayAttendance: attendanceStatsQuery.isLoading,
    monthlyRevenue: paymentStatsQuery.isLoading,
  };
  const handleCheckSession = async () => {
    if (isChecking || isLoading) return;
    setIsChecking(true);
    setSessionStatus("");
    try {
      const currentUser = await fetchUser();
      setSessionStatus(
        currentUser ? "dashboard.sessionVerified" : "dashboard.sessionFailed",
      );
    } catch {
      setSessionStatus("dashboard.sessionFailed");
    } finally {
      setIsChecking(false);
    }
  };
  return (
    <motion.div
      variants={container}
      initial={shouldReduceMotion ? false : "hidden"}
      animate="visible"
      className="space-y-6 sm:space-y-8"
    >
      <motion.section variants={reveal}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#C80E0E] dark:text-[#FF4242]">
            {t(
              role === "owner"
                ? "dashboard.ownerWorkspace"
                : "dashboard.staffWorkspace",
            )}
          </p>
          <p className="flex items-center gap-2 text-xs text-muted">
            <CalendarDays size={15} aria-hidden="true" />
            {currentDate}
          </p>
        </div>
        <h1 className="mt-3 wrap-break-word text-3xl leading-tight sm:text-4xl xl:text-5xl">
          {t("dashboard.welcomeLabel")}
          <span className="block text-[#C80E0E] dark:text-[#FF4242]">
            {firstName}.
          </span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          {t("dashboard.managementIntro")}
        </p>
      </motion.section>
      <motion.section
        variants={container}
        aria-label={t("dashboard.gymStats")}
        className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      >
        {visibleStats.map((item) => (
          <StatCard
            key={item.id}
            title={t(`dashboard.${item.id}`)}
            icon={item.icon}
            value={values[item.id]}
            description={t(`dashboard.${item.description}`)}
            isLoading={loading[item.id]}
          />
        ))}
      </motion.section>
      {[
        statsError,
        membershipStatsQuery.error,
        attendanceStatsQuery.error,
        paymentStatsQuery.error,
      ].map(
        (error, index) =>
          error && (
            <p
              key={index}
              role="alert"
              className="text-sm text-red-700 dark:text-red-400"
            >
              {error}
            </p>
          ),
      )}
      <motion.section variants={reveal}>
        <div className="mb-4">
          <h2 className="text-lg tracking-wide sm:text-xl">
            {t("dashboard.quickActions")}
          </h2>
          <p className="mt-1 text-xs text-muted">{t("dashboard.quickIntro")}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {quickActions.map(({ id, description, icon: Icon, to }) => (
            <Link
              key={id}
              to={to}
              className="block rounded-sharp border border-border bg-secondary p-4 sm:p-5 transition-colors hover:border-accent active:bg-primary"
            >
              <Icon size={25} className="text-accent" aria-hidden="true" />
              <h3 className="mt-4 text-xs tracking-wide sm:text-sm">
                {t(`dashboard.${id}`)}
              </h3>
              <p className="mt-2 text-[11px] text-muted">
                {t(`dashboard.${description}`)}
              </p>
            </Link>
          ))}
        </div>
      </motion.section>
      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <motion.section
          variants={reveal}
          className="min-w-0 rounded-sharp border border-border bg-secondary p-5 sm:p-6"
        >
          <div className="flex items-center gap-3">
            <Activity size={22} className="text-accent" aria-hidden="true" />
            <h2 className="text-lg tracking-wide">
              {t("dashboard.recentActivity")}
            </h2>
          </div>
          <div className="flex min-h-52 flex-col items-center justify-center px-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-sharp border border-border bg-primary text-muted">
              <Activity size={27} aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm font-semibold text-heading">
              {t("dashboard.activityUnavailable")}
            </p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
              {t("dashboard.activityDescription")}
            </p>
          </div>
        </motion.section>
        <motion.section
          variants={reveal}
          className="min-w-0 rounded-sharp border border-border bg-secondary p-5 sm:p-6"
        >
          <h2 className="text-lg tracking-wide">
            {t("dashboard.yourAccount")}
          </h2>
          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sharp bg-accent/10 text-accent">
              <UserRound size={24} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="wrap-break-word text-sm font-semibold text-heading">
                {user?.name}
              </p>
              <p className="mt-1 text-xs capitalize text-muted">
                {t("workspace.account", { role: t(`roles.${role}`) })}
              </p>
            </div>
          </div>
          <div className="mt-5 space-y-4 border-t border-border pt-4">
            <div>
              <p className="text-xs text-muted">
                {t("dashboard.registeredMobile")}
              </p>
              <p className="mt-1 text-sm font-medium">+91 {user?.phone}</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-green-700 dark:text-green-400">
              <ShieldCheck size={17} aria-hidden="true" />
              {t("dashboard.authenticatedAccount")}
            </div>
          </div>
        </motion.section>
      </div>
      <motion.section
        variants={reveal}
        className="rounded-sharp border border-border bg-secondary p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base tracking-wide">
              {t("dashboard.sessionSecurity")}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
              {t("dashboard.sessionDescription")}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={RefreshCw}
            isLoading={isChecking}
            disabled={isLoading}
            loadingText={t("dashboard.checking")}
            onClick={handleCheckSession}
          >
            {t("dashboard.verifySession")}
          </Button>
        </div>
        {sessionStatus && (
          <p role="status" className="mt-4 text-sm text-muted">
            {t(sessionStatus)}
          </p>
        )}
      </motion.section>
    </motion.div>
  );
};
export default DashboardPage;
