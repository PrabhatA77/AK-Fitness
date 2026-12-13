const IST_OFFSET_MS = 330 * 60 * 1000;

export const getISTDateKey = (date = new Date()) => {
  return new Date(
    date.getTime() + IST_OFFSET_MS
  )
    .toISOString()
    .slice(0, 10);
};

// Format attendance calendar date
export const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
};

// Format entry and exit time
export const formatTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
};

// Format session duration
export const formatDuration = (minutes) => {
  if (minutes == null) return "Pending";

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return hours > 0
    ? `${hours}h ${remaining}m`
    : `${remaining}m`;
};

// Get calendar month details
export const getMonthDetails = (monthKey) => {
  const [year, month] = monthKey
    .split("-")
    .map(Number);

  const firstDate = new Date(
    Date.UTC(year, month - 1, 1)
  );

  const totalDays = new Date(
    Date.UTC(year, month, 0)
  ).getUTCDate();

  return {
    year,
    month,
    totalDays,

    // Monday-first calendar
    firstDay: (firstDate.getUTCDay() + 6) % 7,

    from: `${monthKey}-01`,

    to: `${monthKey}-${String(totalDays).padStart(2, "0")}`,

    label: new Intl.DateTimeFormat("en-IN", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(firstDate),
  };
};

// Navigate between calendar months
export const shiftMonth = (monthKey, offset) => {
  const [year, month] = monthKey
    .split("-")
    .map(Number);

  const date = new Date(
    Date.UTC(year, month - 1 + offset, 1)
  );

  return date.toISOString().slice(0, 7);
};