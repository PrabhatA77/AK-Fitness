export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" },
  { value: "bank-transfer", label: "Bank Transfer" },
];

// Format currency according to selected language

export const formatCurrency = (
  paise,
  locale = "en-IN"
) => {
  if (!Number.isFinite(paise)) return "—";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
};

// Convert rupees into integer paise

export const rupeesToPaise = (value) => {
  const text = String(value).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return null;
  }

  const [rupees, fraction = ""] = text.split(".");

  const amount =
    Number(rupees) * 100 +
    Number(fraction.padEnd(2, "0"));

  return Number.isSafeInteger(amount) &&
    amount <= 100000000
    ? amount
    : null;
};

// Get payment method label

export const getMethodLabel = (method) =>
  PAYMENT_METHODS.find(
    (item) => item.value === method
  )?.label ?? method;

// Get payment status color

export const getPaymentStatusColor = (status) => {
  switch (status) {
    case "paid":
      return "text-green-700 dark:text-green-400";

    case "partial":
      return "text-amber-700 dark:text-amber-400";

    case "unpaid":
      return "text-red-700 dark:text-red-400";

    default:
      return "text-muted";
  }
};

// Calculate membership payment percentage

export const getPaidPercentage = (price, paid) => {
  if (price === 0) return 100;

  if (
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(paid)
  ) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(0, (paid / price) * 100)
  );
};

// Format payment date according to selected language

export const formatPaymentDate = (
  value,
  locale = "en-IN"
) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
};