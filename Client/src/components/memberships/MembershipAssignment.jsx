import { useCallback, useState } from "react";
import { Search, CheckCircle, X } from "lucide-react";

import Button from "../ui/Button";
import Input from "../ui/Input";
import MembershipCard from "./MembershipCard";

import useMembershipQuery from "../../hooks/useMembershipQuery";

import memberService from "../../services/member.service";
import membershipService from "../../services/membership.service";
import { getApiError } from "../../services/api";

const MembershipAssignment = ({
  plans,
  initialMember = null,
  onSuccess,
  onClose,
}) => {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [selectedMember, setSelectedMember] =
    useState(initialMember);

  const [planId, setPlanId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const memberId = selectedMember?.id;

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

  const loadMembership = useCallback(
    (signal) =>
      memberId
        ? membershipService.getMemberMembership(
            memberId,
            signal
          )
        : Promise.resolve(null),
    [memberId]
  );

  const memberQuery = useMembershipQuery(loadMembers);

  const membershipQuery = useMembershipQuery(
    loadMembership,
    revision
  );

  const membership = membershipQuery.data;

  const activePlans = plans.filter(
    (plan) => plan.isActive
  );

  const selectedPlan = activePlans.find(
    (plan) => plan.id === planId
  );

  const isRenewal = Boolean(membership);

  const hasUpcoming = Boolean(
    membership?.upcomingPeriod
  );

  const canSubmit =
    Boolean(memberId && selectedPlan) &&
    selectedMember?.isActive === true &&
    !membershipQuery.isLoading &&
    !membershipQuery.error &&
    !hasUpcoming &&
    !busy;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!canSubmit) return;

    const confirmed = window.confirm(
      `${isRenewal ? "Renew" : "Assign"} ${selectedPlan.name} for ${selectedMember.name}?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");

    try {
      if (isRenewal) {
        await membershipService.renewMembership(
          memberId,
          planId,
          membership.latestPeriod.id
        );
      } else {
        await membershipService.assignMembership({
          memberId,
          planId,
        });
      }

      onSuccess(
        isRenewal
          ? "Membership renewed successfully."
          : "Membership assigned successfully."
      );
    } catch (error) {
      setError(getApiError(error));

      if (error.response?.status === 409) {
        setRevision((previous) => previous + 1);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-5 rounded-sharp border border-border bg-secondary p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl">
          {isRenewal
            ? "Renew Membership"
            : "Assign Membership"}
        </h2>

        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close membership form"
          className="flex h-11 w-11 items-center justify-center text-muted"
        >
          <X size={22} />
        </button>
      </div>

      {/* Select member */}

      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmittedSearch(search.trim());
          setPage(1);
        }}
      >
        <Input
          aria-label="Search member"
          leftIcon={Search}
          placeholder="Search name or mobile..."
          value={search}
          maxLength={60}
          disabled={busy}
          onChange={(event) => setSearch(event.target.value)}
        />

        <Button
          type="submit"
          variant="secondary"
          disabled={busy}
        >
          Search
        </Button>
      </form>

      {memberQuery.isLoading ? (
        <p role="status" className="text-sm text-muted">
          Loading members...
        </p>
      ) : memberQuery.error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {memberQuery.error}
        </p>
      ) : (
        <div className="space-y-2">
          {memberQuery.data?.members?.map((member) => (
            <button
              key={member.id}
              type="button"
              disabled={busy}
              aria-pressed={memberId === member.id}
              onClick={() => {
                setSelectedMember(member);
                setPlanId("");
                setError("");
              }}
              className={`flex min-h-14 w-full items-center gap-3 rounded-sharp border p-3 text-left ${
                memberId === member.id
                  ? "border-accent bg-accent/10"
                  : "border-border bg-primary"
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="wrap-break-word text-sm font-semibold">
                  {member.name}
                </p>

                <p className="mt-1 text-xs text-muted">
                  +91 {member.phone}
                </p>
              </div>

              {memberId === member.id && (
                <CheckCircle size={20} className="text-accent" />
              )}
            </button>
          ))}

          {memberQuery.data?.members?.length === 0 && (
            <p className="text-sm text-muted">
              No active members found.
            </p>
          )}

          <div className="flex items-center justify-between gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={busy || page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>

            <span className="text-xs text-muted">
              Page {page}
            </span>

            <Button
              size="sm"
              variant="secondary"
              disabled={
                busy ||
                !memberQuery.data?.pagination?.hasNextPage
              }
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {selectedMember && (
        <>
          <p className="text-sm font-semibold">
            Selected Member: {selectedMember.name}
          </p>

          <MembershipCard
            membership={membership}
            isLoading={membershipQuery.isLoading}
            error={membershipQuery.error}
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            <fieldset disabled={busy} className="space-y-3">
              <legend className="mb-3 text-sm font-semibold">
                Select Membership Plan
              </legend>

              {activePlans.map((plan) => (
                <label
                  key={plan.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-sharp border p-3 ${
                    planId === plan.id
                      ? "border-accent bg-accent/10"
                      : "border-border bg-primary"
                  }`}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={plan.id}
                    checked={planId === plan.id}
                    onChange={() => setPlanId(plan.id)}
                    className="h-4 w-4 accent-(--accent-primary)"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="wrap-break-word text-sm font-semibold">
                      {plan.name}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {plan.durationMonths} month(s)
                    </p>
                  </div>

                  <p className="text-sm font-bold">
                    ₹{(plan.priceInPaise / 100).toLocaleString("en-IN")}
                  </p>
                </label>
              ))}
            </fieldset>

            {activePlans.length === 0 && (
              <p className="text-sm text-muted">
                No active membership plans available.
              </p>
            )}

            {hasUpcoming && (
              <p className="text-sm text-muted">
                This member already has an upcoming renewal.
              </p>
            )}

            {selectedMember.isActive === false && (
              <p className="text-sm text-red-600 dark:text-red-400">
                This member account is inactive.
              </p>
            )}

            {selectedPlan && (
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm text-muted">
                  Plan Price
                </span>

                <span className="font-display text-xl font-bold">
                  ₹{(selectedPlan.priceInPaise / 100).toLocaleString("en-IN")}
                </span>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <p className="text-xs text-muted">
              Membership assignment does not record payment.
            </p>

            <Button
              type="submit"
              fullWidth
              disabled={!canSubmit}
              isLoading={busy}
              loadingText="Processing..."
            >
              {isRenewal
                ? "Confirm Renewal"
                : "Confirm Assignment"}
            </Button>
          </form>
        </>
      )}
    </section>
  );
};

export default MembershipAssignment;