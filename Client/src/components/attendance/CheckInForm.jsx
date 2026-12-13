import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import {
  Search,
  LogIn,
  X,
  UserRound,
} from "lucide-react";

import Button from "../ui/Button";
import Input from "../ui/Input";

import useMembershipQuery from "../../hooks/useMembershipQuery";

import memberService from "../../services/member.service";
import attendanceService from "../../services/attendance.service";

import { getApiError } from "../../services/api";

const CheckInForm = ({ onSuccess, onClose }) => {
  const shouldReduceMotion = useReducedMotion();

  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const loadMembers = useCallback(
    (signal) =>
      memberService.getMembers(
        {
          search: submittedSearch,
          status: "active",
          page,
          limit: 5,
        },
        signal
      ),
    [submittedSearch, page]
  );

  const memberQuery = useMembershipQuery(loadMembers);

  const members = memberQuery.data?.members ?? [];
  const pagination = memberQuery.data?.pagination;

  const handleSearch = (event) => {
    event.preventDefault();

    setError("");
    setSubmittedSearch(search.trim());
    setPage(1);
  };

  const handleCheckIn = async (member) => {
    if (busyId) return;

    const confirmed = window.confirm(
      `Record check-in for ${member.name}?`
    );

    if (!confirmed) return;

    setBusyId(member.id);
    setError("");

    try {
      const attendance = await attendanceService.checkIn(
        member.id
      );

      onSuccess(attendance);
    } catch (error) {
      setError(getApiError(error));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <motion.section
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, y: 12 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.25,
      }}
      className="
        space-y-5 rounded-sharp
        border border-border
        bg-secondary p-4 sm:p-6
      "
    >
      {/* Header */}

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl">Record Check-in</h2>

          <p className="mt-2 text-xs text-muted">
            Select a member to record today&apos;s attendance.
          </p>
        </div>

        <button
          type="button"
          disabled={Boolean(busyId)}
          onClick={onClose}
          aria-label="Close check-in form"
          className="
            flex h-11 w-11 shrink-0
            items-center justify-center
            text-muted hover:text-heading
          "
        >
          <X size={22} />
        </button>
      </div>

      {/* Member search */}

      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <Input
          aria-label="Search member"
          leftIcon={Search}
          placeholder="Search name or mobile..."
          value={search}
          maxLength={60}
          disabled={Boolean(busyId)}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

        <Button
          type="submit"
          variant="secondary"
          disabled={Boolean(busyId)}
        >
          Search
        </Button>
      </form>

      {/* Members */}

      {memberQuery.isLoading ? (
        <div role="status" className="space-y-3">
          <span className="sr-only">Loading members...</span>

          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="
                h-20 rounded-sharp
                bg-border motion-safe:animate-pulse
              "
            />
          ))}
        </div>
      ) : memberQuery.error ? (
        <p
          role="alert"
          className="text-sm text-red-700 dark:text-red-400"
        >
          {memberQuery.error}
        </p>
      ) : members.length === 0 ? (
        <p className="py-5 text-center text-sm text-muted">
          No active members found.
        </p>
      ) : (
        <div className="space-y-3">
          {members.map((member) => (
            <article
              key={member.id}
              className="
                flex flex-wrap items-center gap-3
                rounded-sharp border border-border
                bg-primary p-3
              "
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sharp bg-accent/10 text-accent">
                <UserRound size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="wrap-break-word text-sm font-semibold">
                  {member.name}
                </p>

                <p className="mt-1 text-xs text-muted">
                  +91 {member.phone}
                </p>
              </div>

              <Button
                size="sm"
                leftIcon={LogIn}
                isLoading={busyId === member.id}
                disabled={Boolean(busyId)}
                loadingText="Checking..."
                onClick={() => handleCheckIn(member)}
              >
                Check In
              </Button>
            </article>
          ))}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="
            rounded-sharp border border-red-500/30
            bg-red-500/10 p-3 text-sm
            text-red-700 dark:text-red-400
          "
        >
          {error}
        </p>
      )}

      {/* Pagination */}

      {pagination && (
        <div className="flex items-center justify-between gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={page <= 1 || Boolean(busyId)}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </Button>

          <span className="text-xs text-muted">
            {page} / {Math.max(1, pagination.totalPages)}
          </span>

          <Button
            size="sm"
            variant="secondary"
            disabled={
              !pagination.hasNextPage || Boolean(busyId)
            }
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted">
        Members must have an active account and a valid
        membership to check in. Only one check-in is
        permitted per day.
      </p>
    </motion.section>
  );
};

export default CheckInForm;