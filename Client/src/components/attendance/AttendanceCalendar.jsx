import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

import AttendanceCard from "./AttendanceCard";

import {
  getISTDateKey,
  getMonthDetails,
  shiftMonth,
  formatDate,
} from "../../utils/attendanceUtils";

const weekdays = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

const AttendanceCalendar = ({
  month,
  records = [],
  onMonthChange,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const today = getISTDateKey();
  const currentMonth = today.slice(0, 7);

  const details = getMonthDetails(month);

  const [selectedDate, setSelectedDate] = useState(
    month === currentMonth
      ? today
      : details.from
  );

  const recordMap = new Map(
    records.map((record) => [
      record.attendanceDate,
      record,
    ])
  );

  const selectedRecord = recordMap.get(selectedDate);

  return (
    <div className="space-y-4">

      {/* Calendar */}

      <section className="rounded-sharp border border-border bg-secondary p-3 sm:p-6">

        {/* Month navigation */}

        <div className="mb-5 flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() =>
              onMonthChange(shiftMonth(month, -1))
            }
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-sharp border border-border
              bg-primary text-muted
              hover:border-accent hover:text-heading
            "
          >
            <ChevronLeft size={21} />
          </button>

          <h2 className="text-center text-base sm:text-xl">
            {details.label}
          </h2>

          <button
            type="button"
            aria-label="Next month"
            disabled={month >= currentMonth}
            onClick={() =>
              onMonthChange(shiftMonth(month, 1))
            }
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-sharp border border-border
              bg-primary text-muted
              hover:border-accent
              disabled:opacity-30
            "
          >
            <ChevronRight size={21} />
          </button>
        </div>

        {/* Weekdays */}

        <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
          {weekdays.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[10px] font-semibold uppercase text-muted sm:text-xs"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar dates */}

        <div className="grid grid-cols-7 gap-1 sm:gap-2">

          {Array.from(
            { length: details.firstDay },
            (_, index) => (
              <div
                key={`empty-${index}`}
                aria-hidden="true"
              />
            )
          )}

          {Array.from(
            { length: details.totalDays },
            (_, index) => {
              const day = index + 1;

              const dateKey =
                `${month}-${String(day).padStart(2, "0")}`;

              const record = recordMap.get(dateKey);

              const attended = Boolean(record);
              const completed =
                record?.status === "checked-out";

              const isToday = dateKey === today;
              const isSelected = dateKey === selectedDate;
              const isFuture = dateKey > today;

              return (
                <motion.button
                  key={dateKey}
                  type="button"
                  disabled={isFuture}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={
                    `${formatDate(dateKey)}, ${
                      completed
                        ? "Completed session"
                        : attended
                          ? "Check-out pending"
                          : isFuture
                            ? "Future date"
                            : "No attendance"
                    }`
                  }
                  onClick={() => setSelectedDate(dateKey)}
                  whileTap={
                    shouldReduceMotion || isFuture
                      ? undefined
                      : { scale: 0.92 }
                  }
                  className={`
                    relative flex min-h-10 min-w-0
                    items-center justify-center
                    rounded-sharp border
                    text-xs font-semibold
                    transition-colors
                    motion-reduce:transition-none
                    touch-manipulation
                    sm:min-h-14 sm:text-sm

                    ${
                      attended
                        ? completed
                          ? "border-transparent bg-[#C80E0E] text-white"
                          : "border-accent bg-accent/10 text-heading"
                        : "border-border bg-primary text-muted"
                    }

                    ${isSelected ? "ring-2 ring-accent ring-inset" : ""}
                    ${isToday ? "underline underline-offset-4" : ""}
                    ${isFuture ? "cursor-not-allowed opacity-30" : ""}
                  `}
                >
                  {day}

                  {attended && !completed && (
                    <span
                      aria-hidden="true"
                      className="
                        absolute bottom-1
                        h-1 w-1 rounded-full
                        bg-accent
                      "
                    />
                  )}
                </motion.button>
              );
            }
          )}
        </div>

        {/* Legend */}

        <div className="mt-5 flex flex-wrap gap-4 border-t border-border pt-4 text-xs text-muted">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sharp bg-[#C80E0E]" />
            Completed
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sharp border border-accent bg-accent/10" />
            Pending Check-out
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sharp border border-border bg-primary" />
            No Attendance
          </div>
        </div>

        <p className="mt-4 text-sm font-semibold">
          {records.length} recorded visits this month
        </p>
      </section>

      {/* Selected date information */}

      <motion.section
        key={selectedDate}
        initial={
          shouldReduceMotion
            ? false
            : { opacity: 0, y: 8 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.2,
        }}
        className="space-y-3"
      >
        <h3 className="text-sm tracking-wide">
          {formatDate(selectedDate)}
        </h3>

        {selectedRecord ? (
          <AttendanceCard
            record={selectedRecord}
            showMember={false}
          />
        ) : (
          <div className="rounded-sharp border border-border bg-secondary p-6 text-center">
            <CalendarDays
              size={30}
              className="mx-auto text-muted"
            />

            <p className="mt-3 text-sm text-muted">
              No attendance recorded on this date.
            </p>
          </div>
        )}
      </motion.section>

    </div>
  );
};

export default AttendanceCalendar;