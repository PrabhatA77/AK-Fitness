import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import { Plus, Pencil, Dumbbell, Check, Power, Save } from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import useAuthStore from "../../store/useAuthStore";
import membershipService from "../../services/membership.service";
import { getApiError } from "../../services/api";
import { formatCurrency } from "../../utils/paymentUtils";

const PlanForm = ({ plan, onSave, onCancel, busy }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: plan?.name ?? "",
    description: plan?.description ?? "",
    durationMonths: plan?.durationMonths ?? 1,
    price: plan ? String(plan.priceInPaise / 100) : "",
    features: plan?.features?.join("\n") ?? "",
  });
  const [error, setError] = useState("");
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const duration = Number(form.durationMonths);
    const price = Number(form.price);
    const features = form.features
      .split("\n")
      .map((feature) => feature.trim())
      .filter(Boolean);
    if (form.name.trim().length < 2) {
      setError("memberships.invalidPlanName");
      return;
    }
    if (!Number.isInteger(duration) || duration < 1 || duration > 36) {
      setError("memberships.invalidDuration");
      return;
    }
    if (
      !/^\d+(\.\d{1,2})?$/.test(form.price) ||
      !Number.isFinite(price) ||
      price > 1000000
    ) {
      setError("memberships.invalidPrice");
      return;
    }
    if (
      features.length > 10 ||
      features.some((feature) => feature.length > 100)
    ) {
      setError("memberships.invalidFeatures");
      return;
    }
    await onSave({
      name: form.name.trim(),
      description: form.description.trim(),
      durationMonths: duration,
      priceInPaise: Math.round(price * 100),
      features,
    });
  };
  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sharp border border-border bg-secondary p-4 sm:p-6"
    >
      <h2 className="mb-5 text-xl">
        {t(plan ? "memberships.editPlan" : "memberships.createMembershipPlan")}
      </h2>
      <fieldset disabled={busy} className="space-y-4">
        <Input
          label={t("memberships.planName")}
          name="name"
          value={form.name}
          onChange={handleChange}
          maxLength={60}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={t("memberships.durationMonths")}
            name="durationMonths"
            type="number"
            min={1}
            max={36}
            step={1}
            value={form.durationMonths}
            onChange={handleChange}
            required
          />
          <Input
            label={t("memberships.priceRupees")}
            name="price"
            type="number"
            inputMode="decimal"
            min={0}
            max={1000000}
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />
        </div>
        <label className="block text-sm font-semibold">
          {t("memberships.description")}
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={500}
            rows={3}
            className="mt-2 w-full rounded-sharp border border-border bg-primary p-3 text-base text-heading outline-none focus:border-accent"
          />
        </label>
        <label className="block text-sm font-semibold">
          {t("memberships.features")}
          <textarea
            name="features"
            value={form.features}
            onChange={handleChange}
            rows={4}
            placeholder={t("memberships.featuresPlaceholder")}
            className="mt-2 w-full rounded-sharp border border-border bg-primary p-3 text-base text-heading outline-none focus:border-accent"
          />
        </label>
      </fieldset>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          {t(error)}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" disabled={busy} onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          leftIcon={Save}
          isLoading={busy}
          loadingText={t("members.saving")}
        >
          {t("memberships.savePlan")}
        </Button>
      </div>
    </form>
  );
};
const PlanManager = ({ plans = [], isLoading, onRefresh }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const isOwner = useAuthStore((state) => state.user?.role === "owner");
  const shouldReduceMotion = useReducedMotion();
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const handleSave = async (payload) => {
    if (!isOwner || busy || !editor) return;
    setBusy(true);
    setError("");
    try {
      if (editor.plan)
        await membershipService.updatePlan(editor.plan.id, payload);
      else await membershipService.createPlan(payload);
      setEditor(null);
      onRefresh();
    } catch (error) {
      setError(getApiError(error));
    } finally {
      setBusy(false);
    }
  };
  const handleStatus = async (plan) => {
    if (!isOwner || busy) return;
    if (
      !window.confirm(
        t(
          plan.isActive
            ? "memberships.confirmDisable"
            : "memberships.confirmEnable",
          { name: plan.name },
        ),
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      await membershipService.updatePlanStatus(plan.id, !plan.isActive);
      onRefresh();
    } catch (error) {
      setError(getApiError(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl">{t("memberships.plans")}</h2>
          <p className="mt-1 text-sm text-muted">
            {t("memberships.pricingIntro")}
          </p>
        </div>
        {isOwner && (
          <Button
            leftIcon={Plus}
            disabled={busy || isLoading}
            onClick={() => {
              setError("");
              setEditor({ plan: null });
            }}
          >
            {t("memberships.createPlan")}
          </Button>
        )}
      </div>
      {editor && isOwner && (
        <PlanForm
          key={editor.plan?.id ?? "new"}
          plan={editor.plan}
          onSave={handleSave}
          onCancel={() => {
            setEditor(null);
            setError("");
          }}
          busy={busy}
        />
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {isLoading ? (
        <p role="status" className="text-sm text-muted">
          {t("memberships.loadingPlans")}
        </p>
      ) : plans.length === 0 ? (
        <p className="rounded-sharp border border-border bg-secondary p-6 text-center text-sm text-muted">
          {t("memberships.noPlans")}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => (
            <motion.article
              key={plan.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={shouldReduceMotion ? undefined : { y: -3 }}
              className="flex min-w-0 flex-col rounded-sharp border border-border bg-secondary p-5 hover:border-accent/40"
            >
              <div className="flex items-center justify-between">
                <Dumbbell size={29} className="text-accent" />
                <span
                  className={`text-xs font-semibold ${plan.isActive ? "text-green-700 dark:text-green-400" : "text-muted"}`}
                >
                  {t(
                    plan.isActive
                      ? "memberships.available"
                      : "memberships.disabled",
                  )}
                </span>
              </div>
              <h3 className="mt-5 wrap-break-word text-xl">{plan.name}</h3>
              <p className="mt-3 wrap-break-word font-display text-3xl font-bold">
                {formatCurrency(plan.priceInPaise, locale)}
              </p>
              <p className="mt-1 text-sm text-muted">
                {t("membershipCard.months", { count: plan.durationMonths })}
              </p>
              <p className="mt-4 wrap-break-word text-sm text-muted">
                {plan.description}
              </p>
              <ul className="mt-5 flex-1 space-y-3 border-t border-border pt-4">
                {plan.features.map((feature, index) => (
                  <li
                    key={`${feature}-${index}`}
                    className="flex items-start gap-2 text-sm"
                  >
                    <Check size={17} className="shrink-0 text-accent" />
                    <span className="wrap-break-word">{feature}</span>
                  </li>
                ))}
              </ul>
              {isOwner && (
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={Pencil}
                    disabled={busy}
                    onClick={() => {
                      setError("");
                      setEditor({ plan });
                    }}
                  >
                    {t("common.edit")}
                  </Button>
                  <Button
                    variant={plan.isActive ? "danger" : "secondary"}
                    size="sm"
                    leftIcon={Power}
                    disabled={busy}
                    onClick={() => handleStatus(plan)}
                  >
                    {t(
                      plan.isActive
                        ? "memberships.disable"
                        : "memberships.enable",
                    )}
                  </Button>
                </div>
              )}
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
};
export default PlanManager;
