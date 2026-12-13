import { motion, useReducedMotion } from "motion/react";

import {
  UserRound,
  LogIn,
  LogOut,
  Clock,
  CalendarDays,
  CheckCircle,
} from "lucide-react";

import Button from "../ui/Button";

import {
  formatDate,
  formatTime,
  formatDuration,
  getISTDateKey,
} from "../../utils/attendanceUtils";

const AttendanceCard = ({
  record,
  showMember = true,
  onCheckOut,
  isSaving = false,
  disabled = false,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const completed = record.status === "checked-out";

  const checkoutDate =
    record.checkOutAt
      ? getISTDateKey(new Date(record.checkOutAt))
      : null;

  return (
    <motion.article
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, y: 8 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.2,
      }}
      className="
        min-w-0 rounded-sharp
        border border-border
        bg-secondary p-4 sm:p-5
      "
    >
      {/* Identity and status */}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sharp bg-accent/10 text-accent">
          {showMember ? (
            <UserRound size={23} />
          ) : (
            <CalendarDays size={23} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="wrap-break-word text-sm font-semibold">
            {showMember
              ? record.member?.name ?? "Unknown Member"
              : formatDate(record.attendanceDate)}
          </h3>

          <p className="mt-1 text-xs text-muted">
            {showMember && record.member?.phone
              ? `+91 ${record.member.phone}`
              : record.planName}
          </p>
        </div>

        <span
          className={`
            text-xs font-semibold
            ${
              completed
                ? "text-muted"
                : "text-green-700 dark:text-green-400"
            }
          `}
        >
          {completed ? "Completed" : "Check-out Pending"}
        </span>
      </div>

      {showMember && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <CalendarDays size={14} />

          {formatDate(record.attendanceDate)}

          <span>·</span>

          {record.planName}
        </div>
      )}

      {/* Entry and exit timestamps */}

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
        <div className="rounded-sharp bg-primary p-3">
          <p className="flex items-center gap-2 text-xs text-muted">
            <LogIn size={15} className="text-accent" />
            Check-in
          </p>

          <p className="mt-2 text-sm font-semibold tabular-nums">
            {formatTime(record.checkInAt)}
          </p>
        </div>

        <div className="rounded-sharp bg-primary p-3">
          <p className="flex items-center gap-2 text-xs text-muted">
            <LogOut size={15} className="text-accent" />
            Check-out
          </p>

          <p className="mt-2 text-sm font-semibold tabular-nums">
            {record.checkOutAt
              ? formatTime(record.checkOutAt)
              : "Pending"}
          </p>

          {checkoutDate &&
            checkoutDate !== record.attendanceDate && (
              <p className="mt-1 text-xs text-muted">
                {formatDate(checkoutDate)}
              </p>
            )}
        </div>
      </div>

      {/* Duration */}

      <div className="mt-4 flex items-center gap-2 text-xs text-muted">
        <Clock size={16} />

        Session Duration:

        <span className="font-semibold text-heading">
          {formatDuration(record.durationMinutes)}
        </span>
      </div>

      {/* Management action */}

      {!completed && onCheckOut && (
        <Button
          fullWidth
          size="sm"
          variant="outline"
          leftIcon={LogOut}
          className="mt-4"
          isLoading={isSaving}
          disabled={disabled}
          loadingText="Checking out..."
          onClick={() => onCheckOut(record)}
        >
          Record Check-out
        </Button>
      )}

      {completed && (
        <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-green-700 dark:text-green-400">
          <CheckCircle size={16} />
          Session Completed
        </div>
      )}
    </motion.article>
  );
};

export default AttendanceCard;