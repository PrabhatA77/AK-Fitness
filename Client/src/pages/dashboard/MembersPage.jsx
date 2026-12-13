
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  Users,
  UserCheck,
  UserX,
  UserRoundPlus,
  Search,
  Eye,
  Pencil,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";

import StatCard from "../../components/dashboard/StatCard";
import MemberForm from "../../components/members/MemberForm";
import MemberDetails from "../../components/members/MemberDetails";

import useAuthStore from "../../store/useAuthStore";
import useMemberStore from "../../store/useMemberStore";

import memberService from "../../services/member.service";
import { getApiError } from "../../services/api";

import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const Status = ({ active }) => (
  <span
    className={`
      inline-flex items-center gap-1.5
      rounded-sharp px-2 py-1 text-xs font-semibold
      ${
        active
          ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-400"
          : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400"
      }
    `}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {active ? "Active" : "Inactive"}
  </span>
);

const MembersPage = () => {
  const { search: locationSearch } = useLocation();

  const shouldReduceMotion = useReducedMotion();

  const role = useAuthStore((state) => state.user?.role);

  const members = useMemberStore((state) => state.members);
  const stats = useMemberStore((state) => state.stats);
  const pagination = useMemberStore((state) => state.pagination);

  const isLoading = useMemberStore((state) => state.isLoading);
  const isStatsLoading = useMemberStore(
    (state) => state.isStatsLoading
  );

  const error = useMemberStore((state) => state.error);
  const statsError = useMemberStore((state) => state.statsError);

  const fetchMembers = useMemberStore(
    (state) => state.fetchMembers
  );

  const fetchStats = useMemberStore(
    (state) => state.fetchStats
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [revision, setRevision] = useState(0);

  const [panel, setPanel] = useState(() =>
    new URLSearchParams(locationSearch).has("add")
      ? { mode: "create", member: null }
      : null
  );

  const [isSaving, setIsSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const reveal = shouldReduceMotion
    ? reducedMotionVariants
    : fadeUp;

  // Fetch directory with debounced search
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetchMembers(
        {
          search: search.trim(),
          status,
          page,
          limit: 10,
        },
        controller.signal
      );
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, status, page, revision, fetchMembers]);

  // Fetch actual member statistics
  useEffect(() => {
    const controller = new AbortController();

    fetchStats(controller.signal);

    return () => controller.abort();
  }, [revision, fetchStats]);

  const reload = () => {
    setRevision((previous) => previous + 1);
  };

  const openPanel = (mode, member = null) => {
    setActionError("");
    setSuccessMessage("");
    setPanel({ mode, member });
  };

  const closePanel = () => {
    if (isSaving) return;

    setPanel(null);
    setActionError("");
  };

  // Add or update member
  const handleSave = async (payload) => {
    if (isSaving || !panel) return;

    setIsSaving(true);
    setActionError("");

    try {
      if (panel.mode === "create") {
        await memberService.createMember(payload);

        setSearch("");
        setStatus("all");
        setPage(1);

        setSuccessMessage("Member added successfully.");
      } else {
        await memberService.updateMember(
          panel.member.id,
          payload
        );

        setSuccessMessage("Member updated successfully.");
      }

      setPanel(null);
      reload();
    } catch (error) {
      setActionError(getApiError(error));
    } finally {
      setIsSaving(false);
    }
  };

  // Owner-only account status update
  const handleStatusChange = async (member) => {
    if (role !== "owner" || isSaving) return;

    const nextStatus = !member.isActive;

    const confirmed = window.confirm(
      nextStatus
        ? `Activate ${member.name}'s account?`
        : `Deactivate ${member.name}'s account? They will no longer be able to log in.`
    );

    if (!confirmed) return;

    setIsSaving(true);
    setActionError("");

    try {
      const updatedMember =
        await memberService.updateMemberStatus(
          member.id,
          nextStatus
        );

      setPanel({
        mode: "view",
        member: updatedMember,
      });

      setSuccessMessage(
        nextStatus
          ? "Member activated successfully."
          : "Member deactivated successfully."
      );

      setPage(1);
      reload();
    } catch (error) {
      setActionError(getApiError(error));
    } finally {
      setIsSaving(false);
    }
  };

  const renderActions = (member) => (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="secondary"
        leftIcon={Eye}
        disabled={isSaving}
        onClick={() => openPanel("view", member)}
      >
        View
      </Button>

      <Button
        size="sm"
        variant="outline"
        leftIcon={Pencil}
        disabled={isSaving}
        onClick={() => openPanel("edit", member)}
      >
        Edit
      </Button>
    </div>
  );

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
      {/* Page heading */}

      <motion.section
        variants={reveal}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-accent">
            Member Management
          </p>

          <h1 className="mt-2 text-3xl sm:text-4xl">
            Gym Members
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage your registered gym members.
          </p>
        </div>

        <Button
          leftIcon={UserRoundPlus}
          disabled={isSaving}
          onClick={() => openPanel("create")}
        >
          Add Member
        </Button>
      </motion.section>

      {/* Statistics */}

      <motion.section
        variants={reveal}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        <StatCard
          title="Total Members"
          icon={Users}
          value={stats?.totalMembers ?? "—"}
          isLoading={isStatsLoading}
        />

        <StatCard
          title="Active Accounts"
          icon={UserCheck}
          value={stats?.activeMembers ?? "—"}
          isLoading={isStatsLoading}
        />

        <StatCard
          title="Inactive Accounts"
          icon={UserX}
          value={stats?.inactiveMembers ?? "—"}
          isLoading={isStatsLoading}
          className="col-span-2 sm:col-span-1"
        />
      </motion.section>

      {statsError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {statsError}
        </p>
      )}

      {successMessage && (
        <p
          role="status"
          className="rounded-sharp border border-green-600/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400"
        >
          {successMessage}
        </p>
      )}

      {/* Add / edit / view panel */}

      {panel && (
        <motion.section
          key={`${panel.mode}-${panel.member?.id ?? "new"}`}
          initial={
            shouldReduceMotion
              ? false
              : { opacity: 0, y: 12 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.25,
          }}
          className="rounded-sharp border border-border bg-secondary p-4 sm:p-6"
        >
          {panel.mode === "view" ? (
            <MemberDetails
              member={panel.member}
              isOwner={role === "owner"}
              isSaving={isSaving}
              onClose={closePanel}
              onEdit={() => openPanel("edit", panel.member)}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <MemberForm
              member={panel.member}
              onSubmit={handleSave}
              onCancel={closePanel}
              isSaving={isSaving}
            />
          )}

          {actionError && (
            <p
              role="alert"
              className="mt-4 text-sm text-red-600 dark:text-red-400"
            >
              {actionError}
            </p>
          )}
        </motion.section>
      )}

      {/* Search and filter */}

      <motion.section
        variants={reveal}
        className="rounded-sharp border border-border bg-secondary p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            aria-label="Search members"
            placeholder="Search name or mobile..."
            leftIcon={Search}
            value={search}
            maxLength={60}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />

          <select
            aria-label="Filter account status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="min-h-13 rounded-sharp border border-border bg-primary px-4 text-sm text-heading outline-none focus:border-accent"
          >
            <option value="all">All Accounts</option>
            <option value="active">Active Accounts</option>
            <option value="inactive">Inactive Accounts</option>
          </select>

          <Button
            variant="secondary"
            leftIcon={RefreshCw}
            disabled={isLoading || isSaving}
            onClick={reload}
          >
            Refresh
          </Button>
        </div>
      </motion.section>

      {/* Member directory */}

      <motion.section
        variants={reveal}
        className="space-y-3"
        aria-busy={isLoading}
      >
        {isLoading ? (
          <div role="status" className="space-y-3">
            <span className="sr-only">
              Loading members...
            </span>

            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-24 rounded-sharp border border-border bg-secondary motion-safe:animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-sharp border border-border bg-secondary p-6 text-center">
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>

            <Button
              variant="outline"
              className="mt-4"
              onClick={reload}
            >
              Try Again
            </Button>
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-sharp border border-border bg-secondary px-4 py-12 text-center">
            <Users
              size={40}
              className="mx-auto text-muted"
            />

            <h2 className="mt-4 text-lg">
              No Members Found
            </h2>

            <p className="mt-2 text-sm text-muted">
              Add a member or change your search filters.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}

            <div className="hidden overflow-x-auto rounded-sharp border border-border bg-secondary xl:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-primary text-xs uppercase text-muted">
                  <tr>
                    {["Member", "Mobile", "Code", "Status", "Actions"].map(
                      (heading) => (
                        <th key={heading} scope="col" className="p-4">
                          {heading}
                        </th>
                      )
                    )}
                  </tr>
                </thead>

                <tbody>
                  {members.map((member) => (
                    <tr
                      key={member.id}
                      className="border-b border-border last:border-0 hover:bg-primary"
                    >
                      <td className="p-4 font-semibold">
                        {member.name}
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        +91 {member.phone}
                      </td>

                      <td className="p-4 text-xs text-muted">
                        {member.memberCode ?? "Not assigned"}
                      </td>

                      <td className="p-4">
                        <Status active={member.isActive} />
                      </td>

                      <td className="p-4">
                        {renderActions(member)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile and tablet cards */}

            <div className="grid gap-3 md:grid-cols-2 xl:hidden">
              {members.map((member) => (
                <motion.article
                  key={member.id}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.2,
                  }}
                  className="min-w-0 rounded-sharp border border-border bg-secondary p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sharp bg-accent/10 font-display font-bold text-accent">
                      {member.name.slice(0, 1).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="wrap-break-word font-semibold">
                        {member.name}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        +91 {member.phone}
                      </p>
                    </div>

                    <Status active={member.isActive} />
                  </div>

                  <p className="mt-3 text-xs text-muted">
                    {member.memberCode ?? "Member code not assigned"}
                  </p>

                  <div className="mt-3 border-t border-border pt-3">
                    {renderActions(member)}
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}
      </motion.section>

      {/* Pagination */}

      {!isLoading && !error && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">
            {pagination.total} members found
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={ChevronLeft}
              disabled={page <= 1}
              onClick={() => setPage((previous) => previous - 1)}
            >
              Prev
            </Button>

            <span className="text-sm tabular-nums">
              {page} / {Math.max(1, pagination.totalPages)}
            </span>

            <Button
              variant="secondary"
              size="sm"
              rightIcon={ChevronRight}
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default MembersPage;
