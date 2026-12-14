import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import {
  Wallet,
  Banknote,
  Clock,
  Receipt,
  RefreshCw,
  Search,
  Eye,
} from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import StatCard from "../dashboard/StatCard";
import PaymentForm from "./PaymentForm";
import PaymentReceipt from "./PaymentReceipt";
import useMembershipQuery from "../../hooks/useMembershipQuery";
import paymentService from "../../services/payment.service";
import { getApiError } from "../../services/api";
import { formatDate } from "../../utils/attendanceUtils";
import {
  PAYMENT_METHODS,
  formatCurrency,
  formatPaymentDate,
  getMethodLabel,
  getPaymentStatusColor,
  getPaidPercentage,
} from "../../utils/paymentUtils";

const selectClass =
  "min-h-13 w-full rounded-sharp border border-border bg-primary px-3 text-heading outline-none focus:border-accent";
const initialFilters = {
  search: "",
  status: "outstanding",
  method: "all",
  from: "",
  to: "",
};
const methodLabel = (t, method) =>
  t(`paymentMethods.${method}`, { defaultValue: getMethodLabel(method) });

const OwnerPaymentStats = ({ revision }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const reduceMotion = useReducedMotion();
  const query = useMembershipQuery(paymentService.getStats, revision);
  const stats = query.data;
  const cards = [
    {
      title: "dashboard.monthlyRevenue",
      icon: Wallet,
      value: formatCurrency(stats?.monthlyRevenueInPaise, locale),
    },
    {
      title: "payments.todayCollection",
      icon: Banknote,
      value: formatCurrency(stats?.todayRevenueInPaise, locale),
    },
    {
      title: "payments.outstanding",
      icon: Clock,
      value: formatCurrency(stats?.totalDueInPaise, locale),
    },
    {
      title: "payments.monthlyPayments",
      icon: Receipt,
      value: stats?.monthlyPaymentCount ?? "—",
    },
  ];
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((item) => (
          <StatCard
            key={item.title}
            title={t(item.title)}
            icon={item.icon}
            value={item.value}
            isLoading={query.isLoading}
          />
        ))}
      </div>
      {query.error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {query.error}
        </p>
      )}
      {stats && (
        <div className="space-y-4 rounded-sharp border border-border bg-secondary p-4 sm:p-6">
          <h2 className="text-lg">{t("payments.monthlyCollections")}</h2>
          {stats.byMethod.map((item) => {
            const percentage = stats.monthlyRevenueInPaise
              ? (item.amountInPaise / stats.monthlyRevenueInPaise) * 100
              : 0;
            return (
              <div key={item.method}>
                <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="text-muted">
                    {methodLabel(t, item.method)}
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(item.amountInPaise, locale)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-border">
                  <motion.div
                    initial={false}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: reduceMotion ? 0 : 0.3 }}
                    className="h-full bg-accent motion-reduce:transition-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

const DueCard = ({ due, onCollect, disabled }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const reduceMotion = useReducedMotion();
  const percentage = getPaidPercentage(due.priceInPaise, due.paidInPaise);
  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-w-0 space-y-4 rounded-sharp border border-border bg-secondary p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="wrap-break-word text-base">{due.memberName}</h3>
          <p className="mt-1 text-xs text-muted">
            {due.planName} ·{" "}
            {t(`membershipStatus.${due.membershipStatus}`, {
              defaultValue: due.membershipStatus,
            })}
          </p>
          {due.isActive === false && (
            <p className="mt-1 text-xs text-muted">
              {t("members.inactiveAccount")}
            </p>
          )}
        </div>
        <span
          className={`text-xs font-bold uppercase ${getPaymentStatusColor(due.paymentStatus)}`}
        >
          {t(`paymentStatus.${due.paymentStatus}`, {
            defaultValue: due.paymentStatus,
          })}
        </span>
      </div>
      <p className="text-xs text-muted">
        {formatDate(due.startDate, locale)}
        {" – "}
        {formatDate(due.endDate, locale)}
      </p>
      <div className="grid grid-cols-3 gap-2 border-t border-border pt-4">
        {[
          ["payments.price", due.priceInPaise, "text-heading"],
          [
            "payments.paid",
            due.paidInPaise,
            "text-green-700 dark:text-green-400",
          ],
          ["payments.due", due.dueInPaise, "text-accent"],
        ].map(([label, value, color]) => (
          <div key={label} className="min-w-0">
            <p className="text-xs text-muted">{t(label)}</p>
            <p
              className={`mt-1 wrap-break-word text-sm font-semibold ${color}`}
            >
              {formatCurrency(value, locale)}
            </p>
          </div>
        ))}
      </div>
      <div
        role="progressbar"
        aria-label={t("payments.amountPaidProgress")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percentage)}
        className="h-2 overflow-hidden rounded-full bg-border"
      >
        <motion.div
          initial={{ width: reduceMotion ? `${percentage}%` : 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
          className="h-full bg-green-600"
        />
      </div>
      <p className="text-xs text-muted">
        {t("payments.paidPercentage", { percent: Math.round(percentage) })}
      </p>
      {onCollect && due.dueInPaise > 0 && (
        <Button
          fullWidth
          size="sm"
          leftIcon={Wallet}
          disabled={disabled}
          onClick={() => onCollect(due)}
        >
          {t("payments.collect")}
        </Button>
      )}
    </motion.article>
  );
};

const PaymentHistoryCard = ({ payment, onView }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-w-0 space-y-3 rounded-sharp border border-border bg-secondary p-4"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-accent/10 text-accent">
          <Receipt size={23} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="wrap-break-word text-sm font-semibold">
            {payment.memberName}
          </p>
          <p className="mt-1 text-xs text-muted">
            {payment.planName} · {methodLabel(t, payment.method)}
          </p>
        </div>
        <p className="text-right font-semibold text-green-700 dark:text-green-400">
          {formatCurrency(payment.amountInPaise, locale)}
        </p>
      </div>
      <p className="text-xs text-muted">
        {formatPaymentDate(payment.paidAt, locale)}
      </p>
      <p className="wrap-break-word text-xs text-muted">
        {payment.receiptNumber}
      </p>
      <Button
        fullWidth
        size="sm"
        variant="outline"
        leftIcon={Eye}
        onClick={() => onView(payment)}
      >
        {t("payments.viewReceipt")}
      </Button>
    </motion.article>
  );
};

const PaymentWorkspace = ({ personal = false, isOwner = false, userId }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
  const reduceMotion = useReducedMotion();
  const storageKey = `ak-payment-pending:${userId}`;
  const [tab, setTab] = useState("dues");
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [selectedDue, setSelectedDue] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const submittingRef = useRef(false);
  const [pending, setPending] = useState(() => {
    if (personal) return null;
    try {
      return JSON.parse(sessionStorage.getItem(storageKey) || "null");
    } catch {
      return null;
    }
  });
  const loadRecords = useCallback(
    (signal) => {
      const params = { page, limit: 10 };
      if (!personal && appliedFilters.search)
        params.search = appliedFilters.search;
      if (tab === "dues") {
        params.status = appliedFilters.status;
        return personal
          ? paymentService.getMyDues(params, signal)
          : paymentService.getDues(params, signal);
      }
      params.method = appliedFilters.method;
      if (appliedFilters.from) params.from = appliedFilters.from;
      if (appliedFilters.to) params.to = appliedFilters.to;
      return personal
        ? paymentService.getMyPayments(params, signal)
        : paymentService.getPayments(params, signal);
    },
    [tab, page, appliedFilters, personal],
  );
  const query = useMembershipQuery(loadRecords, revision);
  const records =
    tab === "dues" ? (query.data?.dues ?? []) : (query.data?.payments ?? []);
  const pagination = query.data?.pagination;
  const reload = () => setRevision((previous) => previous + 1);
  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  };
  const applyFilters = (event) => {
    event.preventDefault();
    setError("");
    if (
      tab === "history" &&
      filters.from &&
      filters.to &&
      filters.from > filters.to
    ) {
      setError("attendance.invalidRange");
      return;
    }
    setAppliedFilters({ ...filters, search: filters.search.trim() });
    setPage(1);
  };
  const handleTab = (value) => {
    setTab(value);
    setPage(1);
    setSelectedDue(null);
    setError("");
  };

  // Keep the exact request ID and payload until the server confirms the payment.
  const sendPayment = async (payload) => {
    if (personal || submittingRef.current) return;
    submittingRef.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(payload));
      setPending(payload);
      setSelectedDue(null);
      const result = await paymentService.recordPayment(payload);
      setReceipt(result.payment);
      setMessage(result.replayed ? "payments.recovered" : "payments.recorded");
      try {
        sessionStorage.removeItem(storageKey);
        setPending(null);
      } catch {
        setError("payments.clearFailedAfterPayment");
      }
      setPage(1);
      reload();
    } catch (error) {
      setError(getApiError(error));
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  };
  const handleNewPayment = async (payload) => {
    if (pending || busy || personal) return;
    if (!globalThis.crypto?.randomUUID) {
      setError("payments.secureRequired");
      return;
    }
    await sendPayment({
      ...payload,
      requestId: globalThis.crypto.randomUUID(),
    });
  };
  const discardPending = () => {
    if (busy || !pending) return;
    if (!window.confirm(t("payments.confirmClear"))) return;
    try {
      sessionStorage.removeItem(storageKey);
      setPending(null);
      setError("");
      reload();
    } catch {
      setError("payments.clearFailed");
    }
  };
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-accent">
            {t(personal ? "payments.yourFees" : "payments.management")}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl">
            {t(personal ? "dashboard.myPayments" : "nav.Payments")}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {t(
              personal ? "payments.personalIntro" : "payments.managementIntro",
            )}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={RefreshCw}
          onClick={reload}
          disabled={busy}
        >
          {t("common.refresh")}
        </Button>
      </section>
      {!personal && isOwner && <OwnerPaymentStats revision={revision} />}
      {message && (
        <p
          role="status"
          className="rounded-sharp border border-green-600/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400"
        >
          {t(message)}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-sharp border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-400"
        >
          {typeof error === "string" &&
          (error.startsWith("payments.") || error.startsWith("attendance."))
            ? t(error)
            : error}
        </p>
      )}
      {!personal && pending && (
        <section className="space-y-3 rounded-sharp border border-amber-500/40 bg-secondary p-4">
          <h2 className="text-lg">{t("payments.pendingRequest")}</h2>
          <p className="text-sm text-muted">
            {t("payments.amount")}:{" "}
            {formatCurrency(pending.amountInPaise, locale)}
            {" · "}
            {methodLabel(t, pending.method)}
          </p>
          <p className="wrap-break-word text-xs text-muted">
            {t("payments.memberId")}: {pending.memberId}
          </p>
          <p className="wrap-break-word text-xs text-muted">
            {t("payments.requestId")}: {pending.requestId}
          </p>
          <p className="text-sm text-muted">{t("payments.retryHint")}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              isLoading={busy}
              loadingText={t("payments.recording")}
              onClick={() => sendPayment(pending)}
            >
              {t("payments.retrySame")}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={discardPending}
            >
              {t("payments.clearVerified")}
            </Button>
          </div>
        </section>
      )}
      {!personal && selectedDue && !pending && (
        <PaymentForm
          key={selectedDue.membershipPeriodId}
          due={selectedDue}
          busy={busy}
          onSubmit={handleNewPayment}
          onCancel={() => setSelectedDue(null)}
        />
      )}
      {receipt && (
        <PaymentReceipt
          key={receipt.id}
          payment={receipt}
          onClose={() => setReceipt(null)}
        />
      )}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <Button
          size="sm"
          variant={tab === "dues" ? "primary" : "secondary"}
          aria-pressed={tab === "dues"}
          disabled={busy}
          onClick={() => handleTab("dues")}
        >
          {t("payments.duesTab")}
        </Button>
        <Button
          size="sm"
          variant={tab === "history" ? "primary" : "secondary"}
          aria-pressed={tab === "history"}
          disabled={busy}
          onClick={() => handleTab("history")}
        >
          {t("payments.historyTab")}
        </Button>
      </div>
      <form
        onSubmit={applyFilters}
        className="space-y-4 rounded-sharp border border-border bg-secondary p-4"
      >
        {!personal && (
          <Input
            label={t("payments.search")}
            name="search"
            leftIcon={Search}
            placeholder={t(
              tab === "dues" ? "payments.searchDues" : "payments.searchHistory",
            )}
            value={filters.search}
            maxLength={tab === "dues" ? 60 : 100}
            onChange={handleFilterChange}
          />
        )}
        {tab === "dues" ? (
          <label className="block space-y-2 text-sm font-semibold">
            {t("payments.status")}
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className={selectClass}
            >
              <option value="outstanding">{t("payments.outstanding")}</option>
              <option value="all">{t("memberships.all")}</option>
              <option value="unpaid">{t("paymentStatus.unpaid")}</option>
              <option value="partial">{t("paymentStatus.partial")}</option>
              <option value="paid">{t("paymentStatus.paid")}</option>
            </select>
          </label>
        ) : (
          <>
            <label className="block space-y-2 text-sm font-semibold">
              {t("payments.method")}
              <select
                name="method"
                value={filters.method}
                onChange={handleFilterChange}
                className={selectClass}
              >
                <option value="all">{t("payments.allMethods")}</option>
                {PAYMENT_METHODS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {methodLabel(t, item.value)}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                type="date"
                label={t("attendance.fromDate")}
                name="from"
                value={filters.from}
                onChange={handleFilterChange}
              />
              <Input
                type="date"
                label={t("attendance.toDate")}
                name="to"
                min={filters.from || undefined}
                value={filters.to}
                onChange={handleFilterChange}
              />
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm">
            {t("common.applyFilters")}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setFilters(initialFilters);
              setAppliedFilters(initialFilters);
              setPage(1);
              setError("");
              reload();
            }}
          >
            {t("common.reset")}
          </Button>
        </div>
      </form>
      {tab === "dues" && query.data && !query.error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sharp border border-border bg-secondary p-4">
          <p className="text-sm text-muted">{t("payments.filteredTotal")}</p>
          <p className="font-display text-xl font-bold text-accent">
            {formatCurrency(query.data.totalDueInPaise, locale)}
          </p>
        </div>
      )}
      {query.isLoading ? (
        <div role="status" className="grid gap-3 md:grid-cols-2">
          <span className="sr-only">{t("payments.loadingRecords")}</span>
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-48 rounded-sharp border border-border bg-secondary motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : query.error ? (
        <div className="space-y-3 text-center">
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {query.error}
          </p>
          <Button variant="outline" onClick={reload}>
            {t("common.tryAgain")}
          </Button>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-sharp border border-border bg-secondary p-10 text-center">
          <Receipt className="mx-auto text-muted" size={40} />
          <h3 className="mt-4 text-lg">{t("common.noRecords")}</h3>
          <p className="mt-2 text-sm text-muted">
            {t("payments.noRecordsHint")}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tab === "dues"
            ? records.map((due) => (
                <DueCard
                  key={due.membershipPeriodId}
                  due={due}
                  disabled={busy || Boolean(pending) || Boolean(selectedDue)}
                  onCollect={
                    personal
                      ? undefined
                      : (item) => {
                          setSelectedDue(item);
                          setReceipt(null);
                          setError("");
                          setMessage("");
                          window.scrollTo({ top: 0 });
                        }
                  }
                />
              ))
            : records.map((payment) => (
                <PaymentHistoryCard
                  key={payment.id}
                  payment={payment}
                  onView={(item) => {
                    setReceipt(item);
                    window.scrollTo({ top: 0 });
                  }}
                />
              ))}
        </div>
      )}
      {pagination && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">
            {t("attendance.found", { count: pagination.total })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              {t("common.previous")}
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
              {t("common.next")}
            </Button>
          </div>
        </div>
      )}
      {personal && (
        <p className="text-xs text-muted">{t("payments.contactHint")}</p>
      )}
    </motion.div>
  );
};
export default PaymentWorkspace;
