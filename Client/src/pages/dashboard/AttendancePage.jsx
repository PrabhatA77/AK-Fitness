import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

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

  return {
    search: "",
    status: "all",
    from: today,
    to: today,
  };
};

const AttendancePage = () => {
  const { search: locationSearch } = useLocation();

  const shouldReduceMotion = useReducedMotion();

  const [showCheckIn, setShowCheckIn] = useState(
    () =>
      new URLSearchParams(locationSearch).has("check-in")
  );

  const [filters, setFilters] = useState(getTodayFilters);

  const [appliedFilters, setAppliedFilters] =
    useState(getTodayFilters);

  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);

  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load attendance using applied filters

  const loadAttendance = useCallback(
    (signal) =>
      attendanceService.getAttendance(
        {
          ...appliedFilters,
          page,
          limit: 10,
        },
        signal
      ),
    [appliedFilters, page]
  );

  const attendanceQuery = useMembershipQuery(
    loadAttendance,
    revision
  );

  const statsQuery = useMembershipQuery(
    attendanceService.getStats,
    revision
  );

  const records = attendanceQuery.data?.attendance ?? [];
  const pagination = attendanceQuery.data?.pagination;
  const stats = statsQuery.data;

  const reveal = shouldReduceMotion
    ? reducedMotionVariants
    : fadeUp;

  const reload = () => {
    setRevision((previous) => previous + 1);
  };

  // Filter inputs

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!filters.from || !filters.to) {
      setError("Select a start date and end date.");
      return;
    }

    if (filters.from > filters.to) {
      setError("Start date cannot be after end date.");
      return;
    }

    setAppliedFilters({
      ...filters,
      search: filters.search.trim(),
    });

    setPage(1);
  };

  const handleToday = () => {
    const nextFilters = getTodayFilters();

    setFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setPage(1);
    setError("");
    setMessage("");
    reload();
  };

  // Successful member check-in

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

    setMessage(
      `${record.member?.name ?? "Member"} checked in successfully.`
    );

    reload();
  };

  // Record member check-out

  const handleCheckOut = async (record) => {
    if (busyId || showCheckIn) return;

    const confirmed = window.confirm(
      `Record check-out for ${record.member?.name ?? "this member"}?`
    );

    if (!confirmed) return;

    setBusyId(record.id);
    setMessage("");
    setError("");

    try {
      await attendanceService.checkOut(record.id);

      setMessage("Member checked out successfully.");

      setPage(1);
      reload();
    } catch (error) {
      setError(getApiError(error));

      if (error.response?.status === 409) {
        reload();
      }
    } finally {
      setBusyId(null);
    }
  };

  const statistics = [
    {
      title: "Today's Check-ins",
      icon: LogIn,
      value: stats?.todayCheckIns,
    },
    {
      title: "Pending Check-outs",
      icon: Clock,
      value: stats?.todayPendingCheckOut,
    },
    {
      title: "Completed Today",
      icon: CheckCircle,
      value: stats?.todayCheckedOut,
    },
    {
      title: "Monthly Visits",
      icon: CalendarDays,
      value: stats?.monthCheckIns,
    },
  ];

  return (
    <motion.div
      variants={
        shouldReduceMotion
          ? reducedMotionVariants
          : staggerContainer
      }
      initial={shouldReduceMotion ? false : "hidden"}
      animate="visible"
      className="space-y-6"
    >
      {/* Heading */}

      <motion.section
        variants={reveal}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-accent">
            Attendance Management
          </p>

          <h1 className="mt-2 text-3xl sm:text-4xl">
            Gym Attendance
          </h1>

          <p className="mt-2 text-sm text-muted">
            Monitor daily visits and training sessions.
          </p>
        </div>

        <Button
          leftIcon={LogIn}
          disabled={showCheckIn || Boolean(busyId)}
          onClick={() => {
            setShowCheckIn(true);
            setMessage("");
            setError("");
          }}
        >
          Check In Member
        </Button>
      </motion.section>

      {/* Statistics */}

      <motion.section
        variants={reveal}
        className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      >
        {statistics.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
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
          {message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-sharp border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {/* Check-in form */}

      {showCheckIn && (
        <CheckInForm
          onSuccess={handleCheckInSuccess}
          onClose={() => setShowCheckIn(false)}
        />
      )}

      {/* Search and date filters */}

      <motion.section
        variants={reveal}
        className="rounded-sharp border border-border bg-secondary p-4 sm:p-5"
      >
        <form onSubmit={handleApplyFilters}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Search Member"
              name="search"
              leftIcon={Search}
              placeholder="Name or mobile number..."
              value={filters.search}
              maxLength={60}
              onChange={handleChange}
            />

            <label className="block text-sm font-semibold">
              Attendance Status

              <select
                name="status"
                value={filters.status}
                onChange={handleChange}
                className="
                  mt-2 w-full min-h-13
                  rounded-sharp border border-border
                  bg-secondary px-3 text-heading
                  outline-none focus:border-accent
                "
              >
                <option value="all">All Records</option>
                <option value="checked-in">
                  Pending Check-outs
                </option>
                <option value="checked-out">
                  Completed Sessions
                </option>
              </select>
            </label>

            <Input
              label="From Date"
              name="from"
              type="date"
              value={filters.from}
              max={getISTDateKey()}
              onChange={handleChange}
              required
            />

            <Input
              label="To Date"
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
            <Button
              type="submit"
              size="sm"
              leftIcon={Search}
            >
              Apply Filters
            </Button>

            <Button
              size="sm"
              variant="secondary"
              onClick={handleToday}
            >
              Today
            </Button>

            <Button
              size="sm"
              variant="ghost"
              leftIcon={RefreshCw}
              onClick={reload}
            >
              Refresh
            </Button>
          </div>
        </form>
      </motion.section>

      {/* Attendance directory */}

      <motion.section
        variants={reveal}
        className="space-y-4"
        aria-busy={attendanceQuery.isLoading}
      >
        <h2 className="text-lg tracking-wide">
          Attendance Records
        </h2>

        {attendanceQuery.isLoading ? (
          <div role="status" className="grid gap-3 xl:grid-cols-2">
            <span className="sr-only">
              Loading attendance records...
            </span>

            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="
                  h-56 rounded-sharp
                  border border-border
                  bg-secondary motion-safe:animate-pulse
                "
              />
            ))}
          </div>
        ) : attendanceQuery.error ? (
          <div className="rounded-sharp border border-border bg-secondary p-6 text-center">
            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
              {attendanceQuery.error}
            </p>

            <Button
              className="mt-4"
              variant="outline"
              onClick={reload}
            >
              Try Again
            </Button>
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-sharp border border-border bg-secondary p-10 text-center">
            <Users
              size={40}
              className="mx-auto text-muted"
            />

            <h3 className="mt-4 text-lg">
              No Attendance Records
            </h3>

            <p className="mt-2 text-sm text-muted">
              Record a check-in or change your filters.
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

        {/* Pagination */}

        {!attendanceQuery.isLoading && pagination && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {pagination.total} records found
            </p>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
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
                Next
              </Button>
            </div>
          </div>
        )}
      </motion.section>
    </motion.div>
  );
};

export default AttendancePage;