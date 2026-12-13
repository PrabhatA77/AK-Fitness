import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";

import MembershipCard from "../../components/memberships/MembershipCard";

import attendanceService from "../../services/attendance.service";

import membershipService from "../../services/membership.service";

import useMembershipQuery from "../../hooks/useMembershipQuery";
import {
  CalendarCheck,
  Dumbbell,
  Flame,
  Target,
  UserRound,
  ShieldCheck,
  Zap,
  CalendarDays,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";

import useAuthStore from "../../store/useAuthStore";

import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const memberStats = [
  {
    title: "Total Check-ins",
    icon: CalendarCheck,
    description: "Your gym attendance",
  },
  {
    title: "Workouts",
    icon: Dumbbell,
    description: "Completed sessions",
  },
  {
    title: "Training Streak",
    icon: Flame,
    description: "Consistent training days",
  },
  {
    title: "Fitness Progress",
    icon: Target,
    description: "Your personal goals",
  },
];

const MemberDashboardPage = () => {
  const user = useAuthStore((state) => state.user);
  const membershipQuery = useMembershipQuery(membershipService.getMyMembership);

  const attendanceQuery = useMembershipQuery(attendanceService.getMyStats);

  const shouldReduceMotion = useReducedMotion();

  const reveal = shouldReduceMotion ? reducedMotionVariants : fadeUp;

  const container = shouldReduceMotion
    ? reducedMotionVariants
    : staggerContainer;

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Member";

  const currentDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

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
            Your Fitness Workspace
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
          Every workout brings you closer to your goals. Keep showing up and
          keep getting stronger.
        </p>
      </motion.section>

      {/* ======================
          MEMBERSHIP CARD
      ====================== */}

      <motion.section variants={reveal} className="space-y-3">
        <MembershipCard
          membership={membershipQuery.data}
          isLoading={membershipQuery.isLoading}
          error={membershipQuery.error}
        />

        <Link
          to="/dashboard/my-membership"
          className="
      inline-flex min-h-12
      w-full items-center justify-center
      rounded-sharp border border-accent
      px-5 py-3
      font-display text-sm font-bold uppercase
      text-[#C80E0E] dark:text-[#FF4242]
      transition-colors
      hover:bg-accent/10
      touch-manipulation
      sm:w-auto
    "
        >
          View Membership Details
        </Link>

        <Link
  to="/dashboard/my-payments"
  className="
    inline-flex min-h-12
    w-full items-center justify-center
    rounded-sharp border border-border
    bg-secondary px-5 py-3
    font-display text-sm font-bold uppercase
    text-heading transition-colors
    hover:border-accent
    touch-manipulation
    sm:ml-3 sm:w-auto
  "
>
  View Payments & Dues
</Link>
      </motion.section>

      {/* ======================
          PERSONAL STATISTICS
      ====================== */}

      <motion.section
        variants={container}
        aria-label="Personal fitness statistics"
        className="
          grid grid-cols-2 gap-3
          sm:gap-4 xl:grid-cols-4
        "
      >
        {memberStats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            icon={stat.icon}
            value={
              stat.title === "Total Check-ins"
                ? (attendanceQuery.data?.totalCheckIns ?? "—")
                : "—"
            }
            description={stat.description}
            isLoading={
              stat.title === "Total Check-ins" && attendanceQuery.isLoading
            }
          />
        ))}
      </motion.section>

      <motion.section
        variants={reveal}
        className="
    rounded-sharp border border-border
    bg-secondary p-5 sm:p-6
  "
      >
        <div className="flex items-center gap-3">
          <CalendarCheck size={25} className="text-accent" />

          <h2 className="text-lg tracking-wide">Today&apos;s Attendance</h2>
        </div>

        {attendanceQuery.isLoading ? (
          <div
            role="status"
            className="mt-4 h-6 w-40 bg-border motion-safe:animate-pulse"
          >
            <span className="sr-only">Loading attendance...</span>
          </div>
        ) : attendanceQuery.error ? (
          <p
            role="alert"
            className="mt-4 text-sm text-red-700 dark:text-red-400"
          >
            {attendanceQuery.error}
          </p>
        ) : (
          <>
            <p className="mt-4 text-sm font-semibold">
              {attendanceQuery.data?.todayAttendance?.status === "checked-out"
                ? "Today's session completed"
                : attendanceQuery.data?.todayCheckedIn
                  ? "Checked in today — exit pending"
                  : "Not checked in today"}
            </p>

            <p className="mt-2 text-sm text-muted">
              {attendanceQuery.data?.monthCheckIns ?? 0}
              {" gym visits this month."}
            </p>
          </>
        )}

        <Link
          to="/dashboard/my-attendance"
          className="
      mt-5 inline-flex min-h-12
      w-full items-center justify-center
      rounded-sharp border border-accent
      px-5 py-3 font-display
      text-sm font-bold uppercase
      text-[#C80E0E] dark:text-[#FF4242]
      transition-colors hover:bg-accent/10
      touch-manipulation sm:w-auto
    "
        >
          View Attendance History
        </Link>
      </motion.section>

      {/* ======================
          ACCOUNT AND MOTIVATION
      ====================== */}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Account card */}

        <motion.section
          variants={reveal}
          className="
            rounded-sharp border border-border
            bg-secondary p-5 sm:p-6
          "
        >
          <div className="flex items-center gap-3">
            <UserRound size={23} className="text-accent" aria-hidden="true" />

            <h2 className="text-lg tracking-wide">Your Profile</h2>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs text-muted">Full Name</p>

              <p className="mt-1 wrap-break-word text-sm font-semibold">
                {user?.name}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Mobile Number</p>

              <p className="mt-1 text-sm font-semibold">+91 {user?.phone}</p>
            </div>

            <div className="flex items-center gap-2 border-t border-border pt-4 text-xs font-semibold text-green-700 dark:text-green-400">
              <ShieldCheck size={16} aria-hidden="true" />
              Authenticated Member Account
            </div>
          </div>
        </motion.section>

        {/* Motivation card */}

        <motion.section
          variants={reveal}
          className="
            relative isolate overflow-hidden
            rounded-sharp border border-border
            bg-secondary p-5 sm:p-6
          "
        >
          <Dumbbell
            size={150}
            strokeWidth={0.7}
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -bottom-8 -right-8 -z-10
              rotate-[-25deg]
              text-accent opacity-[0.08]
            "
          />

          <div className="flex items-center gap-2 text-accent">
            <Zap size={20} aria-hidden="true" />

            <p className="font-display text-xs font-bold uppercase tracking-widest text-[#C80E0E] dark:text-[#FF4242]">
              Stay Consistent
            </p>
          </div>

          <h2 className="mt-5 text-2xl leading-tight sm:text-3xl">
            Discipline Builds
            <span className="block text-[#C80E0E] dark:text-[#FF4242]">
              Strength.
            </span>
          </h2>

          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Progress comes from consistency, not perfection. Show up for
            yourself and make every session count.
          </p>

          <div className="mt-5 h-0.5 w-12 bg-accent" />
        </motion.section>
      </div>
    </motion.div>
  );
};

export default MemberDashboardPage;
