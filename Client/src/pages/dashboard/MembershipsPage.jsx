import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import {
  CreditCard,
  CalendarX,
  RefreshCw,
  Users,
  Plus,
} from "lucide-react";

import Button from "../../components/ui/Button";
import StatCard from "../../components/dashboard/StatCard";

import PlanManager from "../../components/memberships/PlanManager";
import MembershipCard from "../../components/memberships/MembershipCard";
import MembershipAssignment from "../../components/memberships/MembershipAssignment";

import useMembershipQuery from "../../hooks/useMembershipQuery";
import membershipService from "../../services/membership.service";

import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const MembershipsPage = () => {
  const shouldReduceMotion = useReducedMotion();

  const [tab, setTab] = useState("memberships");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);

  const [assignment, setAssignment] = useState(null);
  const [message, setMessage] = useState("");

  const loadMemberships = useCallback(
    (signal) =>
      membershipService.getMemberships(
        { status, page, limit: 10 },
        signal
      ),
    [status, page]
  );

  const listQuery = useMembershipQuery(
    loadMemberships,
    revision
  );

  const statsQuery = useMembershipQuery(
    membershipService.getStats,
    revision
  );

  const plansQuery = useMembershipQuery(
    membershipService.getPlans,
    revision
  );

  const stats = statsQuery.data;
  const plans = plansQuery.data ?? [];

  const memberships =
    listQuery.data?.memberships ?? [];

  const pagination = listQuery.data?.pagination;

  const reload = () => {
    setRevision((previous) => previous + 1);
  };

  const handleSuccess = (text) => {
    setMessage(text);
    setAssignment(null);
    setStatus("all");
    setPage(1);
    reload();
  };

  const reveal = shouldReduceMotion
    ? reducedMotionVariants
    : fadeUp;

  const statistics = [
    {
      title: "Active Memberships",
      icon: CreditCard,
      value: stats?.activeMemberships,
    },
    {
      title: "Expired Memberships",
      icon: CalendarX,
      value: stats?.expiredMemberships,
    },
    {
      title: "Upcoming Renewals",
      icon: RefreshCw,
      value: stats?.upcomingRenewals,
    },
    {
      title: "Total Memberships",
      icon: Users,
      value: stats?.totalMemberships,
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
            Membership Management
          </p>

          <h1 className="mt-2 text-3xl sm:text-4xl">
            Memberships
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage plans, renewals and membership expiry.
          </p>
        </div>

        <Button
          leftIcon={Plus}
          disabled={
            Boolean(assignment) ||
            plansQuery.isLoading ||
            Boolean(plansQuery.error)
          }
          onClick={() => {
            setTab("memberships");
            setMessage("");
            setAssignment({ member: null });
          }}
        >
          Assign Plan
        </Button>
      </motion.section>

      {/* Statistics */}

      <motion.section
        variants={reveal}
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {statistics.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            icon={item.icon}
            value={item.value ?? "—"}
            isLoading={statsQuery.isLoading}
          />
        ))}
      </motion.section>

      {statsQuery.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {statsQuery.error}
        </p>
      )}

      {plansQuery.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {plansQuery.error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="rounded-sharp border border-green-600/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400"
        >
          {message}
        </p>
      )}

      {/* Navigation tabs */}

      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          ["memberships", "Memberships"],
          ["plans", "Membership Plans"],
        ].map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={tab === value ? "primary" : "secondary"}
            aria-pressed={tab === value}
            disabled={Boolean(assignment)}
            onClick={() => {
              setMessage("");
              setTab(value);
            }}
          >
            {label}
          </Button>
        ))}

        <Button
          size="sm"
          variant="ghost"
          leftIcon={RefreshCw}
          disabled={Boolean(assignment)}
          onClick={reload}
        >
          Refresh
        </Button>
      </div>

      {/* Membership plan management */}

      {tab === "plans" ? (
        <PlanManager
          plans={plans}
          isLoading={plansQuery.isLoading}
          onRefresh={reload}
        />
      ) : (
        <>
          {assignment && (
            <MembershipAssignment
              key={assignment.member?.id ?? "new"}
              plans={plans}
              initialMember={assignment.member}
              onSuccess={handleSuccess}
              onClose={() => setAssignment(null)}
            />
          )}

          {/* Status filter */}

          <label className="block text-sm font-semibold">
            Filter Memberships

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="
                mt-2 block min-h-12 w-full
                rounded-sharp border border-border
                bg-secondary px-3 text-heading
                outline-none focus:border-accent sm:w-64
              "
            >
              <option value="all">All Memberships</option>
              <option value="active">Active Memberships</option>
              <option value="expired">Expired Memberships</option>
              <option value="upcoming">Upcoming Renewals</option>
            </select>
          </label>

          {/* Membership directory */}

          {listQuery.isLoading ? (
            <div role="status" className="grid gap-4 xl:grid-cols-2">
              <span className="sr-only">
                Loading memberships...
              </span>

              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="h-64 rounded-sharp border border-border bg-secondary motion-safe:animate-pulse"
                />
              ))}
            </div>
          ) : listQuery.error ? (
            <div className="space-y-3">
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {listQuery.error}
              </p>

              <Button variant="outline" onClick={reload}>
                Try Again
              </Button>
            </div>
          ) : memberships.length === 0 ? (
            <div className="rounded-sharp border border-border bg-secondary p-10 text-center">
              <CreditCard size={40} className="mx-auto text-muted" />

              <h2 className="mt-4 text-xl">
                No Memberships Found
              </h2>

              <p className="mt-2 text-sm text-muted">
                Assign a membership or change your filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {memberships.map((membership) => (
                <article
                  key={membership.id}
                  className="min-w-0 space-y-3 rounded-sharp border border-border bg-secondary p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="wrap-break-word text-lg">
                        {membership.member.name}
                      </h3>

                      <p className="mt-1 text-xs text-muted">
                        +91 {membership.member.phone}
                      </p>

                      {!membership.member.isActive && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          Inactive account
                        </p>
                      )}
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={RefreshCw}
                      disabled={
                        Boolean(assignment) ||
                        Boolean(membership.upcomingPeriod) ||
                        !membership.member.isActive ||
                        plansQuery.isLoading ||
                        Boolean(plansQuery.error)
                      }
                      onClick={() => {
                        setMessage("");

                        setAssignment({
                          member: {
                            id: membership.userId,
                            ...membership.member,
                          },
                        });

                        window.scrollTo({ top: 0 });
                      }}
                    >
                      Renew
                    </Button>
                  </div>

                  <MembershipCard membership={membership} />
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}

          {!listQuery.isLoading && pagination && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted">
                {pagination.total} memberships found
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
        </>
      )}
    </motion.div>
  );
};

export default MembershipsPage;