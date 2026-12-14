const IST_OFFSET_MS = 330 * 60 * 1000;

// Get current IST date in YYYY-MM-DD format

export const getISTDateKey = (date = new Date()) =>
  new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);

// Format attendance date according to selected language

export const formatDate = (value, locale = "en-IN") => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
};

// Format check-in and check-out time

export const formatTime = (value, locale = "en-IN") => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
};

// Format session duration

export const formatDuration = (minutes, locale = "en-IN") => {
  const isHindi = locale.startsWith("hi");

  if (minutes == null || !Number.isFinite(minutes)) {
    return isHindi ? "बाकी" : "Pending";
  }

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  const number = new Intl.NumberFormat(locale);

  if (isHindi) {
    return hours > 0
      ? `${number.format(hours)} घंटे ${number.format(remaining)} मिनट`
      : `${number.format(remaining)} मिनट`;
  }

  return hours > 0
    ? `${number.format(hours)}h ${number.format(remaining)}m`
    : `${number.format(remaining)}m`;
};

// Get calendar month details

export const getMonthDetails = (monthKey, locale = "en-IN") => {
  const [year, month] = monthKey.split("-").map(Number);

  const firstDate = new Date(Date.UTC(year, month - 1, 1));

  const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return {
    year,
    month,
    totalDays,

    // Monday-first calendar
    firstDay: (firstDate.getUTCDay() + 6) % 7,

    from: `${monthKey}-01`,

    to: `${monthKey}-${String(totalDays).padStart(2, "0")}`,

    label: new Intl.DateTimeFormat(locale, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(firstDate),
  };
};

// Navigate between calendar months

export const shiftMonth = (monthKey, offset) => {
  const [year, month] = monthKey.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1 + offset, 1))
    .toISOString()
    .slice(0, 7);
};
