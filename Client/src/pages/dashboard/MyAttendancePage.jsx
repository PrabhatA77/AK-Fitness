import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import {
  CalendarCheck,
  CalendarDays,
  CheckCircle,
  RefreshCw,
  History,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Button from "../../components/ui/Button";
import StatCard from "../../components/dashboard/StatCard";
import AttendanceCalendar from "../../components/attendance/AttendanceCalendar";
import AttendanceCard from "../../components/attendance/AttendanceCard";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import attendanceService from "../../services/attendance.service";
import {
  getISTDateKey,
  getMonthDetails,
  shiftMonth,
} from "../../utils/attendanceUtils";
import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";
const MyAttendancePage = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const shouldReduceMotion = useReducedMotion();
  const currentMonth = getISTDateKey().slice(0, 7);
  const [month, setMonth] = useState(currentMonth);
  const [revision, setRevision] = useState(0);
  const loadMonthAttendance = useCallback(
    (signal) => {
      const details = getMonthDetails(month);
      return attendanceService.getMyAttendance(
        { from: details.from, to: details.to, page: 1, limit: 31 },
        signal,
      );
    },
    [month],
  );
  const attendanceQuery = useMembershipQuery(loadMonthAttendance, revision);
  const statsQuery = useMembershipQuery(attendanceService.getMyStats, revision);
  const records = attendanceQuery.data?.attendance ?? [];
  const stats = statsQuery.data;
  const reveal = shouldReduceMotion ? reducedMotionVariants : fadeUp;
  const reload = () => setRevision((previous) => previous + 1);
  const statistics = [
    {
      title: "dashboard.totalCheckIns",
      icon: CalendarCheck,
      value: stats?.totalCheckIns,
      description: "attendance.lifetimeVisits",
    },
    {
      title: "attendance.thisMonth",
      icon: CalendarDays,
      value: stats?.monthCheckIns,
      description: "attendance.currentMonthVisits",
    },
    {
      title: "attendance.completedSessions",
      icon: CheckCircle,
      value: stats?.completedSessions,
      description: "attendance.recordedCheckOuts",
    },
  ];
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
            {t("attendance.fitnessJourney")}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl">
            {t("dashboard.myAttendance")}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {t("attendance.personalIntro")}
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          leftIcon={RefreshCw}
          disabled={attendanceQuery.isLoading || statsQuery.isLoading}
          onClick={reload}
        >
          {t("common.refresh")}
        </Button>
      </motion.section>
      <motion.section
        variants={reveal}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        {statistics.map((item, index) => (
          <StatCard
            key={item.title}
            title={t(item.title)}
            icon={item.icon}
            value={item.value ?? "—"}
            description={t(item.description)}
            isLoading={statsQuery.isLoading}
            className={index === 2 ? "col-span-2 sm:col-span-1" : ""}
          />
        ))}
      </motion.section>
      {statsQuery.error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {statsQuery.error}
        </p>
      )}
      <motion.section variants={reveal} className="space-y-3">
        <h2 className="text-lg tracking-wide">
          {t("attendance.todaySession")}
        </h2>
        {statsQuery.isLoading ? (
          <div
            role="status"
            className="h-32 rounded-sharp border border-border bg-secondary motion-safe:animate-pulse"
          >
            <span className="sr-only">{t("attendance.loadingToday")}</span>
          </div>
        ) : statsQuery.error ? (
          <p className="text-sm text-muted">{t("attendance.todayError")}</p>
        ) : stats?.todayAttendance ? (
          <AttendanceCard record={stats.todayAttendance} showMember={false} />
        ) : (
          <div className="rounded-sharp border border-border bg-secondary p-5">
            <CalendarDays size={25} className="text-accent" />
            <h3 className="mt-3 text-base">{t("attendance.notCheckedIn")}</h3>
            <p className="mt-2 text-sm text-muted">
              {t("attendance.notCheckedInHint")}
            </p>
          </div>
        )}
      </motion.section>
      <motion.section variants={reveal} className="space-y-3">
        <h2 className="text-lg tracking-wide">{t("attendance.calendar")}</h2>
        {attendanceQuery.isLoading ? (
          <div
            role="status"
            className="h-96 rounded-sharp border border-border bg-secondary motion-safe:animate-pulse"
          >
            <span className="sr-only">{t("attendance.loadingCalendar")}</span>
          </div>
        ) : attendanceQuery.error ? (
          <div className="rounded-sharp border border-border bg-secondary p-5">
            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
              {attendanceQuery.error}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={ChevronLeft}
                onClick={() => setMonth(shiftMonth(month, -1))}
              >
                {t("attendance.previousMonth")}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                rightIcon={ChevronRight}
                disabled={month >= currentMonth}
                onClick={() => setMonth(shiftMonth(month, 1))}
              >
                {t("attendance.nextMonth")}
              </Button>
              <Button size="sm" onClick={reload}>
                {t("common.tryAgain")}
              </Button>
            </div>
          </div>
        ) : (
          <AttendanceCalendar
            key={month}
            month={month}
            records={records}
            onMonthChange={setMonth}
          />
        )}
      </motion.section>
      <motion.section variants={reveal} className="space-y-4">
        <div className="flex items-center gap-3">
          <History size={22} className="text-accent" />
          <h2 className="text-lg tracking-wide">
            {t("attendance.monthlyHistory")}
          </h2>
        </div>
        <p className="text-sm text-muted">
          {getMonthDetails(month, locale).label}
        </p>
        {attendanceQuery.isLoading ? (
          <p role="status" className="text-sm text-muted">
            {t("attendance.loadingHistory")}
          </p>
        ) : attendanceQuery.error ? (
          <p className="text-sm text-muted">{t("attendance.historyError")}</p>
        ) : records.length === 0 ? (
          <p className="rounded-sharp border border-border bg-secondary p-6 text-center text-sm text-muted">
            {t("attendance.noMonthRecords")}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {records.map((record) => (
              <AttendanceCard
                key={record.id}
                record={record}
                showMember={false}
              />
            ))}
          </div>
        )}
      </motion.section>
    </motion.div>
  );
};
export default MyAttendancePage;
