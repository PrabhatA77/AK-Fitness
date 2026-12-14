import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Wallet, X } from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import {
  PAYMENT_METHODS,
  formatCurrency,
  rupeesToPaise,
} from "../../utils/paymentUtils";

const PaymentForm = ({ due, busy, onSubmit, onCancel }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const reduceMotion = useReducedMotion();
  const [amount, setAmount] = useState(String(due.dueInPaise / 100));
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const amountInPaise = rupeesToPaise(amount);
  const validAmount =
    amountInPaise !== null &&
    amountInPaise > 0 &&
    amountInPaise <= due.dueInPaise;
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (!validAmount) {
      setError("payments.invalidAmount");
      return;
    }
    if (method !== "cash" && !reference.trim()) {
      setError("payments.requireReference");
      return;
    }
    if (!confirmed) {
      setError("payments.requireConfirmation");
      return;
    }
    await onSubmit({
      memberId: due.userId,
      membershipPeriodId: due.membershipPeriodId,
      amountInPaise,
      method,
      transactionReference: method === "cash" ? "" : reference.trim(),
    });
  };
  return (
    <motion.form
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-5 rounded-sharp border border-accent/30 bg-secondary p-4 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl">{t("payments.collect")}</h2>
          <p className="mt-2 text-sm text-muted">
            {due.memberName} · {due.planName}
          </p>
        </div>
        <button
          type="button"
          aria-label={t("payments.closeForm")}
          disabled={busy}
          onClick={onCancel}
          className="flex h-11 w-11 items-center justify-center text-muted"
        >
          <X size={22} />
        </button>
      </div>
      <div className="space-y-3 rounded-sharp border border-border bg-primary p-4">
        {[
          ["payments.planPrice", due.priceInPaise],
          ["payments.previouslyPaid", due.paidInPaise],
          ["payments.outstanding", due.dueInPaise],
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span className="text-sm text-muted">{t(label)}</span>
            <span className="font-semibold tabular-nums">
              {formatCurrency(value, locale)}
            </span>
          </div>
        ))}
      </div>
      <fieldset disabled={busy} className="space-y-4">
        <Input
          label={t("payments.amountRupees")}
          inputMode="decimal"
          value={amount}
          maxLength={12}
          required
          onChange={(event) => {
            setAmount(event.target.value);
            setConfirmed(false);
            setError("");
          }}
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setAmount(String(due.dueInPaise / 100));
            setConfirmed(false);
          }}
        >
          {t("payments.payFull")}
        </Button>
        <label className="block text-sm font-semibold">
          {t("payments.method")}
          <select
            value={method}
            onChange={(event) => {
              setMethod(event.target.value);
              setReference("");
              setConfirmed(false);
            }}
            className="mt-2 min-h-13 w-full rounded-sharp border border-border bg-primary px-3 text-heading outline-none focus:border-accent"
          >
            {PAYMENT_METHODS.map((item) => (
              <option key={item.value} value={item.value}>
                {t(`paymentMethods.${item.value}`, {
                  defaultValue: item.label,
                })}
              </option>
            ))}
          </select>
        </label>
        {method !== "cash" && (
          <Input
            label={t("payments.reference")}
            placeholder={t("payments.referencePlaceholder")}
            value={reference}
            maxLength={100}
            required
            onChange={(event) => {
              setReference(event.target.value);
              setConfirmed(false);
            }}
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <span className="text-sm text-muted">
            {t("payments.remainingBalance")}
          </span>
          <span className="font-display text-xl font-bold text-accent">
            {validAmount
              ? formatCurrency(due.dueInPaise - amountInPaise, locale)
              : "—"}
          </span>
        </div>
        <label className="flex items-start gap-3 text-sm text-muted">
          <input
            type="checkbox"
            checked={confirmed}
            required
            onChange={(event) => setConfirmed(event.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-[#C80E0E]"
          />
          {t("payments.confirmReceived")}
        </label>
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {t(error)}
        </p>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" disabled={busy} onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          leftIcon={Wallet}
          isLoading={busy}
          disabled={!validAmount || !confirmed}
          loadingText={t("payments.recording")}
        >
          {t("payments.record")}
        </Button>
      </div>
      <p className="text-xs text-muted">{t("payments.manualHint")}</p>
    </motion.form>
  );
};
export default PaymentForm;
