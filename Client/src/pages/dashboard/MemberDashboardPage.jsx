import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
import MembershipCard from "../../components/memberships/MembershipCard";
import StatCard from "../../components/dashboard/StatCard";
import attendanceService from "../../services/attendance.service";
import membershipService from "../../services/membership.service";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import useAuthStore from "../../store/useAuthStore";
import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const memberStats = [
  {
    title: "dashboard.totalCheckIns",
    icon: CalendarCheck,
    description: "dashboard.attendanceDescriptionPersonal",
  },
  {
    title: "nav.Workouts",
    icon: Dumbbell,
    description: "dashboard.completedSessions",
  },
  {
    title: "dashboard.trainingStreak",
    icon: Flame,
    description: "dashboard.consistentDays",
  },
  {
    title: "dashboard.fitnessProgress",
    icon: Target,
    description: "dashboard.personalGoals",
  },
];
const linkClass =
  "inline-flex min-h-12 w-full items-center justify-center rounded-sharp px-5 py-3 font-display text-sm font-bold uppercase transition-colors touch-manipulation sm:w-auto";
const accentLink = `${linkClass} border border-accent text-[#C80E0E] dark:text-[#FF4242] hover:bg-accent/10`;
const MemberDashboardPage = () => {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const membershipQuery = useMembershipQuery(membershipService.getMyMembership);
  const attendanceQuery = useMembershipQuery(attendanceService.getMyStats);
  const shouldReduceMotion = useReducedMotion();
  const reveal = shouldReduceMotion ? reducedMotionVariants : fadeUp;
  const container = shouldReduceMotion
    ? reducedMotionVariants
    : staggerContainer;
  const firstName = user?.name?.trim().split(/\s+/)[0] || t("roles.member");
  const currentDate = new Intl.DateTimeFormat(
    i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Asia/Kolkata",
    },
  ).format(new Date());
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
            {t("dashboard.fitnessWorkspace")}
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
          {t("dashboard.memberIntro")}
        </p>
      </motion.section>
      <motion.section variants={reveal} className="space-y-3">
        <MembershipCard
          membership={membershipQuery.data}
          isLoading={membershipQuery.isLoading}
          error={membershipQuery.error}
        />
        <Link to="/dashboard/my-membership" className={accentLink}>
          {t("dashboard.membershipDetails")}
        </Link>
        <Link
          to="/dashboard/my-payments"
          className={`${linkClass} border border-border bg-secondary text-heading hover:border-accent sm:ml-3`}
        >
          {t("dashboard.paymentsDues")}
        </Link>
      </motion.section>
      <motion.section
        variants={container}
        aria-label={t("dashboard.personalStats")}
        className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      >
        {memberStats.map((stat) => (
          <StatCard
            key={stat.title}
            title={t(stat.title)}
            icon={stat.icon}
            value={
              stat.title === "dashboard.totalCheckIns"
                ? (attendanceQuery.data?.totalCheckIns ?? "—")
                : "—"
            }
            description={t(stat.description)}
            isLoading={
              stat.title === "dashboard.totalCheckIns" &&
              attendanceQuery.isLoading
            }
          />
        ))}
      </motion.section>
      <motion.section
        variants={reveal}
        className="rounded-sharp border border-border bg-secondary p-5 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <CalendarCheck size={25} className="text-accent" aria-hidden="true" />
          <h2 className="text-lg tracking-wide">
            {t("dashboard.todayAttendance")}
          </h2>
        </div>
        {attendanceQuery.isLoading ? (
          <div
            role="status"
            className="mt-4 h-6 w-40 bg-border motion-safe:animate-pulse"
          >
            <span className="sr-only">{t("dashboard.loadingAttendance")}</span>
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
              {t(
                attendanceQuery.data?.todayAttendance?.status === "checked-out"
                  ? "dashboard.sessionCompleted"
                  : attendanceQuery.data?.todayCheckedIn
                    ? "dashboard.exitPending"
                    : "dashboard.notCheckedIn",
              )}
            </p>
            <p className="mt-2 text-sm text-muted">
              {t("dashboard.monthVisits", {
                count: attendanceQuery.data?.monthCheckIns ?? 0,
              })}
            </p>
          </>
        )}
        <Link to="/dashboard/my-attendance" className={`mt-5 ${accentLink}`}>
          {t("dashboard.attendanceHistory")}
        </Link>
      </motion.section>
      <div className="grid gap-4 lg:grid-cols-2">
        <motion.section
          variants={reveal}
          className="rounded-sharp border border-border bg-secondary p-5 sm:p-6"
        >
          <div className="flex items-center gap-3">
            <UserRound size={23} className="text-accent" aria-hidden="true" />
            <h2 className="text-lg tracking-wide">
              {t("dashboard.yourProfile")}
            </h2>
          </div>
          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs text-muted">{t("authPages.fullName")}</p>
              <p className="mt-1 wrap-break-word text-sm font-semibold">
                {user?.name}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">{t("auth.mobileNumber")}</p>
              <p className="mt-1 text-sm font-semibold">+91 {user?.phone}</p>
            </div>
            <div className="flex items-center gap-2 border-t border-border pt-4 text-xs font-semibold text-green-700 dark:text-green-400">
              <ShieldCheck size={16} aria-hidden="true" />
              {t("dashboard.authenticatedMember")}
            </div>
          </div>
        </motion.section>
        <motion.section
          variants={reveal}
          className="relative isolate overflow-hidden rounded-sharp border border-border bg-secondary p-5 sm:p-6"
        >
          <Dumbbell
            size={150}
            strokeWidth={0.7}
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 -right-8 -z-10 rotate-[-25deg] text-accent opacity-[0.08]"
          />
          <div className="flex items-center gap-2 text-accent">
            <Zap size={20} aria-hidden="true" />
            <p className="font-display text-xs font-bold uppercase tracking-widest text-[#C80E0E] dark:text-[#FF4242]">
              {t("home.stayConsistent")}
            </p>
          </div>
          <h2 className="mt-5 text-2xl leading-tight sm:text-3xl">
            {t("dashboard.disciplineBuilds")}
            <span className="block text-[#C80E0E] dark:text-[#FF4242]">
              {t("dashboard.strength")}
            </span>
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            {t("dashboard.motivation")}
          </p>
          <div className="mt-5 h-0.5 w-12 bg-accent" />
        </motion.section>
      </div>
    </motion.div>
  );
};
export default MemberDashboardPage;
