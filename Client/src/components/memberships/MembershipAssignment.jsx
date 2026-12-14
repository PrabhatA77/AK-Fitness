import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, CheckCircle, X } from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import MembershipCard from "./MembershipCard";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import memberService from "../../services/member.service";
import membershipService from "../../services/membership.service";
import { getApiError } from "../../services/api";
import { formatCurrency } from "../../utils/paymentUtils";

const MembershipAssignment = ({
  plans,
  initialMember = null,
  onSuccess,
  onClose,
}) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState(initialMember);
  const [planId, setPlanId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const memberId = selectedMember?.id;
  const loadMembers = useCallback(
    (signal) =>
      memberService.getMembers(
        { search: submittedSearch, status: "active", page, limit: 5 },
        signal,
      ),
    [submittedSearch, page],
  );
  const loadMembership = useCallback(
    (signal) =>
      memberId
        ? membershipService.getMemberMembership(memberId, signal)
        : Promise.resolve(null),
    [memberId],
  );
  const memberQuery = useMembershipQuery(loadMembers);
  const membershipQuery = useMembershipQuery(loadMembership, revision);
  const membership = membershipQuery.data;
  const activePlans = plans.filter((plan) => plan.isActive);
  const selectedPlan = activePlans.find((plan) => plan.id === planId);
  const isRenewal = Boolean(membership);
  const hasUpcoming = Boolean(membership?.upcomingPeriod);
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
      t(isRenewal ? "memberships.confirmRenew" : "memberships.confirmAssign", {
        plan: selectedPlan.name,
        name: selectedMember.name,
      }),
    );
    if (!confirmed) return;
    setBusy(true);
    setError("");
    try {
      if (isRenewal)
        await membershipService.renewMembership(
          memberId,
          planId,
          membership.latestPeriod.id,
        );
      else await membershipService.assignMembership({ memberId, planId });
      onSuccess(isRenewal ? "memberships.renewed" : "memberships.assigned");
    } catch (error) {
      setError(getApiError(error));
      if (error.response?.status === 409)
        setRevision((previous) => previous + 1);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="space-y-5 rounded-sharp border border-border bg-secondary p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl">
          {t(
            isRenewal
              ? "memberships.renewMembership"
              : "memberships.assignMembership",
          )}
        </h2>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label={t("memberships.closeForm")}
          className="flex h-11 w-11 items-center justify-center text-muted"
        >
          <X size={22} />
        </button>
      </div>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmittedSearch(search.trim());
          setPage(1);
        }}
      >
        <Input
          aria-label={t("memberships.searchMember")}
          leftIcon={Search}
          placeholder={t("members.searchPlaceholder")}
          value={search}
          maxLength={60}
          disabled={busy}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Button type="submit" variant="secondary" disabled={busy}>
          {t("common.search")}
        </Button>
      </form>
      {memberQuery.isLoading ? (
        <p role="status" className="text-sm text-muted">
          {t("members.loading")}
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
              className={`flex min-h-14 w-full items-center gap-3 rounded-sharp border p-3 text-left ${memberId === member.id ? "border-accent bg-accent/10" : "border-border bg-primary"}`}
            >
              <div className="min-w-0 flex-1">
                <p className="wrap-break-word text-sm font-semibold">
                  {member.name}
                </p>
                <p className="mt-1 text-xs text-muted">+91 {member.phone}</p>
              </div>
              {memberId === member.id && (
                <CheckCircle size={20} className="text-accent" />
              )}
            </button>
          ))}
          {memberQuery.data?.members?.length === 0 && (
            <p className="text-sm text-muted">{t("members.noActiveMembers")}</p>
          )}
          <div className="flex items-center justify-between gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={busy || page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              {t("common.previous")}
            </Button>
            <span className="text-xs text-muted">
              {t("members.page", { page })}
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={busy || !memberQuery.data?.pagination?.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              {t("common.next")}
            </Button>
          </div>
        </div>
      )}
      {selectedMember && (
        <>
          <p className="text-sm font-semibold">
            {t("memberships.selectedMember", { name: selectedMember.name })}
          </p>
          <MembershipCard
            membership={membership}
            isLoading={membershipQuery.isLoading}
            error={membershipQuery.error}
          />
          <form onSubmit={handleSubmit} className="space-y-4">
            <fieldset disabled={busy} className="space-y-3">
              <legend className="mb-3 text-sm font-semibold">
                {t("memberships.selectPlan")}
              </legend>
              {activePlans.map((plan) => (
                <label
                  key={plan.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-sharp border p-3 ${planId === plan.id ? "border-accent bg-accent/10" : "border-border bg-primary"}`}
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
                      {t("membershipCard.months", {
                        count: plan.durationMonths,
                      })}
                    </p>
                  </div>
                  <p className="text-sm font-bold">
                    {formatCurrency(plan.priceInPaise, locale)}
                  </p>
                </label>
              ))}
            </fieldset>
            {activePlans.length === 0 && (
              <p className="text-sm text-muted">
                {t("memberships.noActivePlans")}
              </p>
            )}
            {hasUpcoming && (
              <p className="text-sm text-muted">
                {t("memberships.alreadyUpcoming")}
              </p>
            )}
            {selectedMember.isActive === false && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {t("memberships.inactiveMember")}
              </p>
            )}
            {selectedPlan && (
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm text-muted">
                  {t("membershipCard.planPrice")}
                </span>
                <span className="font-display text-xl font-bold">
                  {formatCurrency(selectedPlan.priceInPaise, locale)}
                </span>
              </div>
            )}
            {error && (
              <p
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
              >
                {error}
              </p>
            )}
            <p className="text-xs text-muted">{t("memberships.noPayment")}</p>
            <Button
              type="submit"
              fullWidth
              disabled={!canSubmit}
              isLoading={busy}
              loadingText={t("memberships.processing")}
            >
              {t(
                isRenewal
                  ? "memberships.confirmRenewal"
                  : "memberships.confirmAssignment",
              )}
            </Button>
          </form>
        </>
      )}
    </section>
  );
};
export default MembershipAssignment;
