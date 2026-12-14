import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import {
  LogIn,
  Clock,
  CalendarDays,
  CheckCircle,
  Search,
  RefreshCw,
  Users,
} from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import StatCard from "../../components/dashboard/StatCard";
import CheckInForm from "../../components/attendance/CheckInForm";
import AttendanceCard from "../../components/attendance/AttendanceCard";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import attendanceService from "../../services/attendance.service";
import { getApiError } from "../../services/api";
import { getISTDateKey } from "../../utils/attendanceUtils";
import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";
const getTodayFilters = () => {
  const today = getISTDateKey();
  return { search: "", status: "all", from: today, to: today };
};
const AttendancePage = () => {
  const { t } = useTranslation();
  const { search: locationSearch } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [showCheckIn, setShowCheckIn] = useState(() =>
    new URLSearchParams(locationSearch).has("check-in"),
  );
  const [filters, setFilters] = useState(getTodayFilters);
  const [appliedFilters, setAppliedFilters] = useState(getTodayFilters);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(null);
  const loadAttendance = useCallback(
    (signal) =>
      attendanceService.getAttendance(
        { ...appliedFilters, page, limit: 10 },
        signal,
      ),
    [appliedFilters, page],
  );
  const attendanceQuery = useMembershipQuery(loadAttendance, revision);
  const statsQuery = useMembershipQuery(attendanceService.getStats, revision);
  const records = attendanceQuery.data?.attendance ?? [];
  const pagination = attendanceQuery.data?.pagination;
  const stats = statsQuery.data;
  const reveal = shouldReduceMotion ? reducedMotionVariants : fadeUp;
  const reload = () => setRevision((previous) => previous + 1);
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  };
  const handleApplyFilters = (event) => {
    event.preventDefault();
    setError("");
    setMessage(null);
    if (!filters.from || !filters.to) {
      setError("attendance.selectDates");
      return;
    }
    if (filters.from > filters.to) {
      setError("attendance.invalidRange");
      return;
    }
    setAppliedFilters({ ...filters, search: filters.search.trim() });
    setPage(1);
  };
  const handleToday = () => {
    const nextFilters = getTodayFilters();
    setFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setPage(1);
    setError("");
    setMessage(null);
    reload();
  };
  const handleCheckInSuccess = (record) => {
    const nextFilters = {
      ...getTodayFilters(),
      from: record.attendanceDate,
      to: record.attendanceDate,
    };
    setFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setPage(1);
    setShowCheckIn(false);
    setError("");
    setMessage({ key: "attendance.checkInSuccess", name: record.member?.name });
    reload();
  };
  const handleCheckOut = async (record) => {
    if (busyId || showCheckIn) return;
    if (
      !window.confirm(
        t("attendance.confirmCheckOut", {
          name: record.member?.name ?? t("attendance.thisMember"),
        }),
      )
    )
      return;
    setBusyId(record.id);
    setMessage(null);
    setError("");
    try {
      await attendanceService.checkOut(record.id);
      setMessage({ key: "attendance.checkOutSuccess" });
      setPage(1);
      reload();
    } catch (error) {
      setError(getApiError(error));
      if (error.response?.status === 409) reload();
    } finally {
      setBusyId(null);
    }
  };
  const statistics = [
    {
      title: "attendance.todayCheckIns",
      icon: LogIn,
      value: stats?.todayCheckIns,
    },
    {
      title: "attendance.pendingCheckOuts",
      icon: Clock,
      value: stats?.todayPendingCheckOut,
    },
    {
      title: "attendance.completedToday",
      icon: CheckCircle,
      value: stats?.todayCheckedOut,
    },
    {
      title: "attendance.monthlyVisits",
      icon: CalendarDays,
      value: stats?.monthCheckIns,
    },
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
            {t("attendance.management")}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl">
            {t("attendance.gymAttendance")}
          </h1>
          <p className="mt-2 text-sm text-muted">{t("attendance.intro")}</p>
        </div>
        <Button
          leftIcon={LogIn}
          disabled={showCheckIn || Boolean(busyId)}
          onClick={() => {
            setShowCheckIn(true);
            setMessage(null);
            setError("");
          }}
        >
          {t("attendance.checkInMember")}
        </Button>
      </motion.section>
      <motion.section
        variants={reveal}
        className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      >
        {statistics.map((stat) => (
          <StatCard
            key={stat.title}
            title={t(stat.title)}
            icon={stat.icon}
            value={stat.value ?? "—"}
            isLoading={statsQuery.isLoading}
          />
        ))}
      </motion.section>
      {statsQuery.error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {statsQuery.error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="rounded-sharp border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400"
        >
          {t(message.key, { name: message.name ?? t("roles.member") })}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-sharp border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-400"
        >
          {error.startsWith("attendance.") ? t(error) : error}
        </p>
      )}
      {showCheckIn && (
        <CheckInForm
          onSuccess={handleCheckInSuccess}
          onClose={() => setShowCheckIn(false)}
        />
      )}
      <motion.section
        variants={reveal}
        className="rounded-sharp border border-border bg-secondary p-4 sm:p-5"
      >
        <form onSubmit={handleApplyFilters}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("attendance.searchMember")}
              name="search"
              leftIcon={Search}
              placeholder={t("attendance.searchPlaceholder")}
              value={filters.search}
              maxLength={60}
              onChange={handleChange}
            />
            <label className="block text-sm font-semibold">
              {t("attendance.status")}
              <select
                name="status"
                value={filters.status}
                onChange={handleChange}
                className="mt-2 w-full min-h-13 rounded-sharp border border-border bg-secondary px-3 text-heading outline-none focus:border-accent"
              >
                <option value="all">{t("attendance.allRecords")}</option>
                <option value="checked-in">
                  {t("attendance.pendingCheckOuts")}
                </option>
                <option value="checked-out">
                  {t("attendance.completedSessions")}
                </option>
              </select>
            </label>
            <Input
              label={t("attendance.fromDate")}
              name="from"
              type="date"
              value={filters.from}
              max={getISTDateKey()}
              onChange={handleChange}
              required
            />
            <Input
              label={t("attendance.toDate")}
              name="to"
              type="date"
              value={filters.to}
              min={filters.from}
              max={getISTDateKey()}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="submit" size="sm" leftIcon={Search}>
              {t("common.applyFilters")}
            </Button>
            <Button size="sm" variant="secondary" onClick={handleToday}>
              {t("attendance.today")}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={RefreshCw}
              onClick={reload}
            >
              {t("common.refresh")}
            </Button>
          </div>
        </form>
      </motion.section>
      <motion.section
        variants={reveal}
        className="space-y-4"
        aria-busy={attendanceQuery.isLoading}
      >
        <h2 className="text-lg tracking-wide">{t("attendance.records")}</h2>
        {attendanceQuery.isLoading ? (
          <div role="status" className="grid gap-3 xl:grid-cols-2">
            <span className="sr-only">{t("attendance.loadingRecords")}</span>
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-56 rounded-sharp border border-border bg-secondary motion-safe:animate-pulse"
              />
            ))}
          </div>
        ) : attendanceQuery.error ? (
          <div className="rounded-sharp border border-border bg-secondary p-6 text-center">
            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
              {attendanceQuery.error}
            </p>
            <Button className="mt-4" variant="outline" onClick={reload}>
              {t("common.tryAgain")}
            </Button>
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-sharp border border-border bg-secondary p-10 text-center">
            <Users size={40} className="mx-auto text-muted" />
            <h3 className="mt-4 text-lg">{t("attendance.noRecords")}</h3>
            <p className="mt-2 text-sm text-muted">
              {t("attendance.noRecordsHint")}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {records.map((record) => (
              <AttendanceCard
                key={record.id}
                record={record}
                onCheckOut={handleCheckOut}
                isSaving={busyId === record.id}
                disabled={Boolean(busyId) || showCheckIn}
              />
            ))}
          </div>
        )}
        {!attendanceQuery.isLoading && pagination && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {t("attendance.found", { count: pagination.total })}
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
      </motion.section>
    </motion.div>
  );
};
export default AttendancePage;
