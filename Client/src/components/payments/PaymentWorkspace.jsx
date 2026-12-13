import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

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

const selectClass = `
  min-h-13 w-full rounded-sharp
  border border-border bg-primary
  px-3 text-heading outline-none
  focus:border-accent
`;

const initialFilters = {
  search: "",
  status: "outstanding",
  method: "all",
  from: "",
  to: "",
};

// Owner-only financial statistics

const OwnerPaymentStats = ({ revision }) => {
  const query = useMembershipQuery(
    paymentService.getStats,
    revision
  );

  const stats = query.data;

  const cards = [
    {
      title: "Monthly Revenue",
      icon: Wallet,
      value: formatCurrency(stats?.monthlyRevenueInPaise),
    },
    {
      title: "Today's Collection",
      icon: Banknote,
      value: formatCurrency(stats?.todayRevenueInPaise),
    },
    {
      title: "Outstanding Dues",
      icon: Clock,
      value: formatCurrency(stats?.totalDueInPaise),
    },
    {
      title: "Monthly Payments",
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
            title={item.title}
            icon={item.icon}
            value={item.value}
            isLoading={query.isLoading}
          />
        ))}
      </div>

      {query.error && (
        <p
          role="alert"
          className="text-sm text-red-700 dark:text-red-400"
        >
          {query.error}
        </p>
      )}

      {stats && (
        <div className="space-y-4 rounded-sharp border border-border bg-secondary p-4 sm:p-6">
          <h2 className="text-lg">Monthly Collections</h2>

          {stats.byMethod.map((item) => {
            const percentage = stats.monthlyRevenueInPaise
              ? item.amountInPaise /
                stats.monthlyRevenueInPaise * 100
              : 0;

            return (
              <div key={item.method}>
                <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="text-muted">
                    {getMethodLabel(item.method)}
                  </span>

                  <span className="font-semibold">
                    {formatCurrency(item.amountInPaise)}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-border">
                  <motion.div
                    initial={false}
                    animate={{ width: `${percentage}%` }}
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

// Individual membership balance card

const DueCard = ({ due, onCollect, disabled }) => {
  const reduceMotion = useReducedMotion();

  const percentage = getPaidPercentage(
    due.priceInPaise,
    due.paidInPaise
  );

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-w-0 space-y-4 rounded-sharp border border-border bg-secondary p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="wrap-break-word text-base">
            {due.memberName}
          </h3>

          <p className="mt-1 text-xs text-muted">
            {due.planName} · {due.membershipStatus}
          </p>

          {due.isActive === false && (
            <p className="mt-1 text-xs text-muted">
              Inactive account
            </p>
          )}
        </div>

        <span
          className={`text-xs font-bold uppercase ${getPaymentStatusColor(
            due.paymentStatus
          )}`}
        >
          {due.paymentStatus}
        </span>
      </div>

      <p className="text-xs text-muted">
        {formatDate(due.startDate)}
        {" – "}
        {formatDate(due.endDate)}
      </p>

      <div className="grid grid-cols-3 gap-2 border-t border-border pt-4">
        {[
          ["Price", due.priceInPaise, "text-heading"],
          ["Paid", due.paidInPaise, "text-green-700 dark:text-green-400"],
          ["Due", due.dueInPaise, "text-accent"],
        ].map(([label, value, color]) => (
          <div key={label} className="min-w-0">
            <p className="text-xs text-muted">{label}</p>

            <p className={`mt-1 wrap-break-word text-sm font-semibold ${color}`}>
              {formatCurrency(value)}
            </p>
          </div>
        ))}
      </div>

      <div
        role="progressbar"
        aria-label="Membership amount paid"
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
        {Math.round(percentage)}% paid
      </p>

      {onCollect && due.dueInPaise > 0 && (
        <Button
          fullWidth
          size="sm"
          leftIcon={Wallet}
          disabled={disabled}
          onClick={() => onCollect(due)}
        >
          Collect Payment
        </Button>
      )}
    </motion.article>
  );
};

// Individual payment history card

const PaymentHistoryCard = ({ payment, onView }) => {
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
            {payment.planName} · {getMethodLabel(payment.method)}
          </p>
        </div>

        <p className="text-right font-semibold text-green-700 dark:text-green-400">
          {formatCurrency(payment.amountInPaise)}
        </p>
      </div>

      <p className="text-xs text-muted">
        {formatPaymentDate(payment.paidAt)}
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
        View Receipt
      </Button>
    </motion.article>
  );
};

// Main shared payment workspace

const PaymentWorkspace = ({
  personal = false,
  isOwner = false,
  userId,
}) => {
  const reduceMotion = useReducedMotion();

  const storageKey = `ak-payment-pending:${userId}`;

  const [tab, setTab] = useState("dues");
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState(initialFilters);

  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);

  const [selectedDue, setSelectedDue] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const submittingRef = useRef(false);

  // Recover an uncertain payment after a page refresh.

  const [pending, setPending] = useState(() => {
    if (personal) return null;

    try {
      return JSON.parse(
        sessionStorage.getItem(storageKey) || "null"
      );
    } catch {
      return null;
    }
  });

  const loadRecords = useCallback(
    (signal) => {
      const params = {
        page,
        limit: 10,
      };

      if (!personal && appliedFilters.search) {
        params.search = appliedFilters.search;
      }

      if (tab === "dues") {
        params.status = appliedFilters.status;

        return personal
          ? paymentService.getMyDues(params, signal)
          : paymentService.getDues(params, signal);
      }

      params.method = appliedFilters.method;

      if (appliedFilters.from) {
        params.from = appliedFilters.from;
      }

      if (appliedFilters.to) {
        params.to = appliedFilters.to;
      }

      return personal
        ? paymentService.getMyPayments(params, signal)
        : paymentService.getPayments(params, signal);
    },
    [tab, page, appliedFilters, personal]
  );

  const query = useMembershipQuery(loadRecords, revision);

  const records =
    tab === "dues"
      ? query.data?.dues ?? []
      : query.data?.payments ?? [];

  const pagination = query.data?.pagination;

  const reload = () =>
    setRevision((previous) => previous + 1);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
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
      setError("Start date cannot be after end date.");
      return;
    }

    setAppliedFilters({
      ...filters,
      search: filters.search.trim(),
    });

    setPage(1);
  };

  const handleTab = (value) => {
    setTab(value);
    setPage(1);
    setSelectedDue(null);
    setError("");
  };

  // Submit or retry the exact same payment request.

  const sendPayment = async (payload) => {
    if (personal || submittingRef.current) return;

    submittingRef.current = true;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      // Save before sending so that a refresh or timeout
      // cannot accidentally create a different request ID.

      sessionStorage.setItem(
        storageKey,
        JSON.stringify(payload)
      );

      setPending(payload);
      setSelectedDue(null);

      const result =
        await paymentService.recordPayment(payload);

      setReceipt(result.payment);

      setMessage(
        result.replayed
          ? "Existing payment recovered successfully."
          : "Payment recorded successfully."
      );

      try {
        sessionStorage.removeItem(storageKey);
        setPending(null);
      } catch {
        setError(
          "Payment recorded, but local retry data could not be cleared."
        );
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
      setError("A secure HTTPS or localhost connection is required.");
      return;
    }

    await sendPayment({
      ...payload,
      requestId: globalThis.crypto.randomUUID(),
    });
  };

  const discardPending = () => {
    if (busy || !pending) return;

    const confirmed = window.confirm(
      "Have you checked payment history and confirmed this request does not need to be retried? Clearing it does not cancel or reverse a recorded payment."
    );

    if (!confirmed) return;

    try {
      sessionStorage.removeItem(storageKey);
      setPending(null);
      setError("");
      reload();
    } catch {
      setError("Unable to clear local retry information.");
    }
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Heading */}

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-accent">
            {personal ? "Your Membership Fees" : "Financial Management"}
          </p>

          <h1 className="mt-2 text-3xl sm:text-4xl">
            {personal ? "My Payments" : "Payments"}
          </h1>

          <p className="mt-2 text-sm text-muted">
            {personal
              ? "View your payments, dues and receipts."
              : "Manage membership fees and payment records."}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          leftIcon={RefreshCw}
          onClick={reload}
          disabled={busy}
        >
          Refresh
        </Button>
      </section>

      {!personal && isOwner && (
        <OwnerPaymentStats revision={revision} />
      )}

      {message && (
        <p
          role="status"
          className="rounded-sharp border border-green-600/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400"
        >
          {message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-sharp border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {/* Recover incomplete or uncertain payment */}

      {!personal && pending && (
        <section className="space-y-3 rounded-sharp border border-amber-500/40 bg-secondary p-4">
          <h2 className="text-lg">
            Pending Payment Request
          </h2>

          <p className="text-sm text-muted">
            Amount: {formatCurrency(pending.amountInPaise)}
            {" · "}
            {getMethodLabel(pending.method)}
          </p>

          <p className="wrap-break-word text-xs text-muted">
            Member ID: {pending.memberId}
          </p>

          <p className="wrap-break-word text-xs text-muted">
            Request ID: {pending.requestId}
          </p>

          <p className="text-sm text-muted">
            The payment may already have been recorded.
            Retry this same request instead of creating
            a new payment.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              isLoading={busy}
              onClick={() => sendPayment(pending)}
            >
              Retry Same Payment
            </Button>

            <Button
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={discardPending}
            >
              Clear After Verification
            </Button>
          </div>
        </section>
      )}

      {/* Payment collection form */}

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

      {/* Tabs */}

      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <Button
          size="sm"
          variant={tab === "dues" ? "primary" : "secondary"}
          aria-pressed={tab === "dues"}
          disabled={busy}
          onClick={() => handleTab("dues")}
        >
          Membership Dues
        </Button>

        <Button
          size="sm"
          variant={tab === "history" ? "primary" : "secondary"}
          aria-pressed={tab === "history"}
          disabled={busy}
          onClick={() => handleTab("history")}
        >
          Payment History
        </Button>
      </div>

      {/* Filters */}

      <form
        onSubmit={applyFilters}
        className="space-y-4 rounded-sharp border border-border bg-secondary p-4"
      >
        {!personal && (
          <Input
            label="Search Payments"
            name="search"
            leftIcon={Search}
            placeholder={
              tab === "dues"
                ? "Member name or mobile..."
                : "Name, mobile or receipt..."
            }
            value={filters.search}
            maxLength={tab === "dues" ? 60 : 100}
            onChange={handleFilterChange}
          />
        )}

        {tab === "dues" ? (
          <label className="block space-y-2 text-sm font-semibold">
            Payment Status

            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className={selectClass}
            >
              <option value="outstanding">Outstanding Dues</option>
              <option value="all">All Memberships</option>
              <option value="unpaid">Unpaid</option>
              <option value="partial">Partially Paid</option>
              <option value="paid">Fully Paid</option>
            </select>
          </label>
        ) : (
          <>
            <label className="block space-y-2 text-sm font-semibold">
              Payment Method

              <select
                name="method"
                value={filters.method}
                onChange={handleFilterChange}
                className={selectClass}
              >
                <option value="all">All Methods</option>

                {PAYMENT_METHODS.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                type="date"
                label="From Date"
                name="from"
                value={filters.from}
                onChange={handleFilterChange}
              />

              <Input
                type="date"
                label="To Date"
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
            Apply Filters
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
            Reset
          </Button>
        </div>
      </form>

      {/* Outstanding balance summary */}

      {tab === "dues" && query.data && !query.error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sharp border border-border bg-secondary p-4">
          <p className="text-sm text-muted">
            Outstanding Total for Applied Filters
          </p>

          <p className="font-display text-xl font-bold text-accent">
            {formatCurrency(query.data.totalDueInPaise)}
          </p>
        </div>
      )}

      {/* Directory */}

      {query.isLoading ? (
        <div role="status" className="grid gap-3 md:grid-cols-2">
          <span className="sr-only">
            Loading payment records...
          </span>

          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-48 rounded-sharp border border-border bg-secondary motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : query.error ? (
        <div className="space-y-3 text-center">
          <p
            role="alert"
            className="text-sm text-red-700 dark:text-red-400"
          >
            {query.error}
          </p>

          <Button variant="outline" onClick={reload}>
            Try Again
          </Button>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-sharp border border-border bg-secondary p-10 text-center">
          <Receipt
            className="mx-auto text-muted"
            size={40}
          />

          <h3 className="mt-4 text-lg">
            No Records Found
          </h3>

          <p className="mt-2 text-sm text-muted">
            No records match your selected filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tab === "dues"
            ? records.map((due) => (
                <DueCard
                  key={due.membershipPeriodId}
                  due={due}
                  disabled={
                    busy ||
                    Boolean(pending) ||
                    Boolean(selectedDue)
                  }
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

      {/* Pagination */}

      {pagination && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">
            {pagination.total} records found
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

      {personal && (
        <p className="text-xs text-muted">
          Contact gym staff to pay outstanding fees.
          Online payments are not available yet.
        </p>
      )}
    </motion.div>
  );
};

export default PaymentWorkspace;