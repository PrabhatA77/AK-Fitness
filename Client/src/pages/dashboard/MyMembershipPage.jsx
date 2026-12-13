import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import {
  History,
  RefreshCw,
  CreditCard,
} from "lucide-react";

import Button from "../../components/ui/Button";

import MembershipCard from "../../components/memberships/MembershipCard";
import PlanManager from "../../components/memberships/PlanManager";

import membershipService from "../../services/membership.service";
import useMembershipQuery from "../../hooks/useMembershipQuery";

import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));

const MyMembershipPage = () => {
  const shouldReduceMotion = useReducedMotion();

  const [revision, setRevision] = useState(0);

  const membershipQuery = useMembershipQuery(
    membershipService.getMyMembership,
    revision
  );

  const plansQuery = useMembershipQuery(
    membershipService.getPlans,
    revision
  );

  const membership = membershipQuery.data;
  const history = membership?.history ?? [];

  const reveal = shouldReduceMotion
    ? reducedMotionVariants
    : fadeUp;

  const reload = () => {
    setRevision((previous) => previous + 1);
  };

  return (
    <motion.div
      variants={
        shouldReduceMotion
          ? reducedMotionVariants
          : staggerContainer
      }
      initial={shouldReduceMotion ? false : "hidden"}
      animate="visible"
      className="space-y-6 sm:space-y-8"
    >
      {/* Page heading */}

      <motion.section
        variants={reveal}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-accent">
            Your Fitness Journey
          </p>

          <h1 className="mt-2 text-3xl sm:text-4xl">
            My Membership
          </h1>

          <p className="mt-2 text-sm text-muted">
            Track your plan, validity and renewal history.
          </p>
        </div>

        <Button
          size="sm"
          variant="secondary"
          leftIcon={RefreshCw}
          disabled={
            membershipQuery.isLoading ||
            plansQuery.isLoading
          }
          onClick={reload}
        >
          Refresh
        </Button>
      </motion.section>

      {/* Current membership */}

      <motion.section variants={reveal}>
        <MembershipCard
          membership={membership}
          isLoading={membershipQuery.isLoading}
          error={membershipQuery.error}
        />
      </motion.section>

      {/* Membership history */}

      <motion.section
        variants={reveal}
        className="rounded-sharp border border-border bg-secondary p-4 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <History size={23} className="text-accent" />

          <h2 className="text-lg sm:text-xl">
            Membership History
          </h2>
        </div>

        {membershipQuery.isLoading ? (
          <div role="status" className="mt-5 space-y-3">
            <span className="sr-only">
              Loading history...
            </span>

            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-20 rounded-sharp bg-border motion-safe:animate-pulse"
              />
            ))}
          </div>
        ) : membershipQuery.error ? (
          <p className="mt-5 text-sm text-muted">
            Unable to load membership history.
          </p>
        ) : history.length === 0 ? (
          <div className="py-10 text-center">
            <CreditCard
              size={36}
              className="mx-auto text-muted"
            />

            <p className="mt-4 text-sm text-muted">
              You do not have any membership history yet.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {history.map((period) => (
              <article
                key={period.id}
                className="flex flex-wrap items-center gap-3 rounded-sharp border border-border bg-primary p-3 sm:p-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sharp bg-accent/10 text-accent">
                  <CreditCard size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="wrap-break-word text-sm font-semibold">
                    {period.planName}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {formatDate(period.startDate)}
                    {" – "}
                    {formatDate(period.endDate)}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {period.durationMonths} month(s)
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-display text-sm font-bold">
                    ₹{(period.priceInPaise / 100).toLocaleString("en-IN")}
                  </p>

                  <p
                    className={`mt-1 text-xs font-semibold capitalize ${
                      period.status === "active"
                        ? "text-green-700 dark:text-green-400"
                        : period.status === "expired"
                          ? "text-red-700 dark:text-red-400"
                          : "text-muted"
                    }`}
                  >
                    {period.status}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </motion.section>

      {/* Available membership plans */}

      <motion.section variants={reveal}>
        {plansQuery.error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {plansQuery.error}
          </p>
        ) : (
          <PlanManager
            plans={plansQuery.data ?? []}
            isLoading={plansQuery.isLoading}
            onRefresh={reload}
          />
        )}

        <p className="mt-4 text-xs text-muted">
          Contact AK Fitness staff to purchase or
          renew your membership. Online payment
          is not available yet.
        </p>
      </motion.section>
    </motion.div>
  );
};

export default MyMembershipPage;