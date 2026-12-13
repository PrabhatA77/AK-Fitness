import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useMemberStore from "../../store/useMemberStore";
import membershipService from "../../services/membership.service";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import attendanceService from "../../services/attendance.service";
import paymentService from "../../services/payment.service";

import { formatCurrency } from "../../utils/paymentUtils";

import { motion, useReducedMotion } from "motion/react";

import {
  Users,
  CreditCard,
  CalendarCheck,
  CalendarDays,
  Wallet,
  UserRoundPlus,
  ChartNoAxesCombined,
  Activity,
  ShieldCheck,
  RefreshCw,
  UserRound,
  Lock,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";
import Button from "../../components/ui/Button";

import useAuthStore from "../../store/useAuthStore";

import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const statistics = [
  {
    title: "Total Members",
    icon: Users,
    description: "Registered gym members",
    roles: ["owner", "staff"],
  },
  {
    title: "Active Memberships",
    icon: CreditCard,
    description: "Current subscriptions",
    roles: ["owner", "staff"],
  },
  {
    title: "Today's Attendance",
    icon: CalendarCheck,
    description: "Daily member check-ins",
    roles: ["owner", "staff"],
  },
  {
    title: "Monthly Revenue",
    icon: Wallet,
    description: "Current month earnings",
    roles: ["owner"],
  },
];

const quickActions = [
  {
    title: "Add Member",
    icon: UserRoundPlus,
    roles: ["owner", "staff"],
  },
  {
    title: "Record Attendance",
    icon: CalendarCheck,
    roles: ["owner", "staff"],
  },
  {
    title: "Record Payment",
    icon: Wallet,
    roles: ["owner", "staff"],
  },
  {
    title: "View Reports",
    icon: ChartNoAxesCombined,
    roles: ["owner"],
  },
];

const DashboardPage = () => {
  const skipPaymentStats = async () => null;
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

  const visibleActions = quickActions.filter((item) =>
    item.roles.includes(role),
  );

  const reveal = shouldReduceMotion ? reducedMotionVariants : fadeUp;

  const container = shouldReduceMotion
    ? reducedMotionVariants
    : staggerContainer;

  const currentDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const firstName = user?.name?.trim().split(/\s+/)[0] || "User";

  const handleCheckSession = async () => {
    if (isChecking || isLoading) return;

    setIsChecking(true);
    setSessionStatus("");

    try {
      const currentUser = await fetchUser();

      setSessionStatus(
        currentUser
          ? "Session verified successfully."
          : "Unable to verify your session.",
      );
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
      {/* ======================
          WELCOME SECTION
      ====================== */}

      <motion.section variants={reveal}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p
            className="
              font-display text-xs font-bold
              uppercase tracking-[0.2em]
              text-[#C80E0E] dark:text-[#FF4242]
            "
          >
            {role === "owner" ? "Owner Workspace" : "Staff Workspace"}
          </p>

          <p className="flex items-center gap-2 text-xs text-muted">
            <CalendarDays size={15} aria-hidden="true" />

            {currentDate}
          </p>
        </div>

        <h1 className="mt-3 wrap-break-word text-3xl leading-tight sm:text-4xl xl:text-5xl">
          Welcome Back,
          <span className="block text-[#C80E0E] dark:text-[#FF4242]">
            {firstName}.
          </span>
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Here&apos;s your AK Fitness management overview. Manage your gym from
          one workspace.
        </p>
      </motion.section>

      {/* ======================
          STATISTICS
      ====================== */}

      <motion.section
        variants={container}
        aria-label="Gym statistics"
        className="
          grid grid-cols-2 gap-3
          sm:gap-4 xl:grid-cols-4
        "
      >
        {visibleStats.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            icon={item.icon}
            value={
              item.title === "Total Members"
                ? (stats?.totalMembers ?? "—")
                : item.title === "Active Memberships"
                  ? (membershipStatsQuery.data?.activeMemberships ?? "—")
                  : item.title === "Today's Attendance"
                    ? (attendanceStatsQuery.data?.todayCheckIns ?? "—")
                    : item.title === "Monthly Revenue"
                      ? formatCurrency(
                          paymentStatsQuery.data?.monthlyRevenueInPaise,
                        )
                      : "—"
            }
            description={item.description}
            isLoading={
              (item.title === "Total Members" && isStatsLoading) ||
              (item.title === "Active Memberships" &&
                membershipStatsQuery.isLoading) ||
              (item.title === "Today's Attendance" &&
                attendanceStatsQuery.isLoading) ||
              (item.title === "Monthly Revenue" && paymentStatsQuery.isLoading)
            }
          />
        ))}
      </motion.section>

      {statsError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {statsError}
        </p>
      )}

      {membershipStatsQuery.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {membershipStatsQuery.error}
        </p>
      )}

      {attendanceStatsQuery.error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {attendanceStatsQuery.error}
        </p>
      )}

      {paymentStatsQuery.error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {paymentStatsQuery.error}
        </p>
      )}

      {/* ======================
          QUICK ACTIONS
      ====================== */}

      <motion.section variants={reveal}>
        <div className="mb-4">
          <h2 className="text-lg tracking-wide sm:text-xl">Quick Actions</h2>

          <p className="mt-1 text-xs text-muted">
            Access frequently used management tools.
          </p>
        </div>

        <div
          className="
            grid grid-cols-2 gap-3
            sm:gap-4 xl:grid-cols-4
          "
        >
          {visibleActions.map((action) => {
            const Icon = action.icon;

            if (action.title === "Add Member") {
              return (
                <Link
                  key={action.title}
                  to="/dashboard/members?add=1"
                  className="
        block rounded-sharp
        border border-border
        bg-secondary p-4 sm:p-5
        transition-colors
        hover:border-accent
        active:bg-primary
      "
                >
                  <Icon size={25} className="text-accent" aria-hidden="true" />

                  <h3 className="mt-4 text-xs tracking-wide sm:text-sm">
                    Add Member
                  </h3>

                  <p className="mt-2 text-[11px] text-muted">
                    Register a new gym member
                  </p>
                </Link>
              );
            }

            if (action.title === "Record Attendance") {
              return (
                <Link
                  key={action.title}
                  to="/dashboard/attendance?check-in=1"
                  className="
        block rounded-sharp
        border border-border
        bg-secondary p-4 sm:p-5
        transition-colors
        hover:border-accent
        active:bg-primary
      "
                >
                  <Icon size={25} className="text-accent" aria-hidden="true" />

                  <h3 className="mt-4 text-xs tracking-wide sm:text-sm">
                    Record Attendance
                  </h3>

                  <p className="mt-2 text-[11px] text-muted">
                    Check in a gym member
                  </p>
                </Link>
              );
            }

            if (action.title === "Record Payment") {
  return (
    <Link
      key={action.title}
      to="/dashboard/payments"
      className="
        block rounded-sharp
        border border-border
        bg-secondary p-4 sm:p-5
        transition-colors
        hover:border-accent
        active:bg-primary
      "
    >
      <Icon
        size={25}
        className="text-accent"
        aria-hidden="true"
      />

      <h3 className="mt-4 text-xs tracking-wide sm:text-sm">
        Record Payment
      </h3>

      <p className="mt-2 text-[11px] text-muted">
        Collect membership fees
      </p>
    </Link>
  );
}

            return (
              <motion.div
                key={action.title}
                variants={reveal}
                aria-disabled="true"
                className="
                  relative rounded-sharp
                  border border-border
                  bg-secondary p-4 sm:p-5
                "
              >
                <div className="flex items-center justify-between">
                  <Icon size={25} className="text-accent" aria-hidden="true" />

                  <Lock size={14} className="text-muted" aria-hidden="true" />
                </div>

                <h3 className="mt-4 text-xs tracking-wide sm:text-sm">
                  {action.title}
                </h3>

                <p className="mt-2 text-[11px] text-muted">Coming soon</p>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* ======================
          ACTIVITY AND ACCOUNT
      ====================== */}

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        {/* Recent activity */}

        <motion.section
          variants={reveal}
          className="
            min-w-0 rounded-sharp
            border border-border
            bg-secondary p-5 sm:p-6
          "
        >
          <div className="flex items-center gap-3">
            <Activity size={22} className="text-accent" aria-hidden="true" />

            <h2 className="text-lg tracking-wide">Recent Activity</h2>
          </div>

          <div
            className="
              flex min-h-52 flex-col
              items-center justify-center
              px-4 text-center
            "
          >
            <div
              className="
                flex h-14 w-14
                items-center justify-center
                rounded-sharp border border-border
                bg-primary text-muted
              "
            >
              <Activity size={27} aria-hidden="true" />
            </div>

            <p className="mt-4 text-sm font-semibold text-heading">
              Activity feed not available yet
            </p>

            <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
              Member registrations, attendance and payment activity will appear
              here once those modules are connected.
            </p>
          </div>
        </motion.section>

        {/* Account information */}

        <motion.section
          variants={reveal}
          className="
            min-w-0 rounded-sharp
            border border-border
            bg-secondary p-5 sm:p-6
          "
        >
          <h2 className="text-lg tracking-wide">Your Account</h2>

          <div className="mt-5 flex items-center gap-3">
            <div
              className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-sharp
                bg-accent/10 text-accent
              "
            >
              <UserRound size={24} aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="wrap-break-word text-sm font-semibold text-heading">
                {user?.name}
              </p>

              <p className="mt-1 text-xs capitalize text-muted">
                {role} Account
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4 border-t border-border pt-4">
            <div>
              <p className="text-xs text-muted">Registered Mobile</p>

              <p className="mt-1 text-sm font-medium">+91 {user?.phone}</p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-green-700 dark:text-green-400">
              <ShieldCheck size={17} aria-hidden="true" />
              Authenticated Account
            </div>
          </div>
        </motion.section>
      </div>

      {/* ======================
          SESSION VERIFICATION
      ====================== */}

      <motion.section
        variants={reveal}
        className="
          rounded-sharp border border-border
          bg-secondary p-5 sm:p-6
        "
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base tracking-wide">Session Security</h2>

            <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
              Verify your current authenticated session with the server.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            leftIcon={RefreshCw}
            isLoading={isChecking}
            disabled={isLoading}
            loadingText="Checking..."
            onClick={handleCheckSession}
          >
            Verify Session
          </Button>
        </div>

        {sessionStatus && (
          <p role="status" className="mt-4 text-sm text-muted">
            {sessionStatus}
          </p>
        )}
      </motion.section>
    </motion.div>
  );
};

export default DashboardPage;
