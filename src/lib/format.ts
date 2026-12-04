import type { Transfer } from "#/db/schema";

const TIME_ZONE = "Africa/Lagos";

const wholeNaira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

const time = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: TIME_ZONE });

const dayAndMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
});

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });

const monthYear = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dateKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });

const hour = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: TIME_ZONE,
});

const splitNaira = (minor: bigint): { whole: string; fraction: string } => {
  const sign = minor < 0n ? "-" : "";
  const absolute = minor < 0n ? -minor : minor;
  return {
    whole: `${sign}₦${wholeNaira.format(absolute / 100n)}`,
    fraction: (absolute % 100n).toString().padStart(2, "0"),
  };
};

const formatNaira = (minor: bigint): string => {
  const { whole, fraction } = splitNaira(minor);
  return `${whole}.${fraction}`;
};

const formatSignedNaira = (minor: bigint, direction: Transfer["direction"]): string =>
  direction === "in" ? `+${formatNaira(minor)}` : formatNaira(minor);

const formatTime = (date: Date): string => time.format(date);

const formatShortDate = (date: Date): string => shortDate.format(date);

const formatLongDate = (date: Date): string =>
  `${weekday.format(date)}, ${dayAndMonth.format(date)}`;

const formatMonthName = (monthKey: string): string =>
  monthName.format(new Date(`${monthKey}-01T00:00:00Z`));

const toDateKey = (date: Date): string => dateKey.format(date);

const toMonthKey = (date: Date): string => toDateKey(date).slice(0, 7);

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const monthKeyToDate = (monthKey: string): Date => new Date(`${monthKey}-01T00:00:00Z`);

const formatMonthYear = (monthKey: string): string => monthYear.format(monthKeyToDate(monthKey));

const isMonthKey = (value: unknown): value is string =>
  typeof value === "string" && MONTH_KEY_PATTERN.test(value);

const LAGOS_UTC_OFFSET = "+01:00";

const getNextMonthKey = (monthKey: string): string => {
  const [year = 0, month = 1] = monthKey.split("-").map(Number);
  return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7);
};

const getMonthRange = (monthKey: string): { start: Date; end: Date } => ({
  start: new Date(`${monthKey}-01T00:00:00${LAGOS_UTC_OFFSET}`),
  end: new Date(`${getNextMonthKey(monthKey)}-01T00:00:00${LAGOS_UTC_OFFSET}`),
});

const getDayRange = (dayKey: string): { start: Date; end: Date } => {
  const start = new Date(`${dayKey}T00:00:00${LAGOS_UTC_OFFSET}`);
  return { start, end: new Date(start.getTime() + ONE_DAY_MS) };
};

const getRecentMonthKeys = (count: number, now: Date): string[] => {
  const [year = 0, month = 1] = toMonthKey(now).split("-").map(Number);
  return Array.from({ length: count }, (_, offset) =>
    new Date(Date.UTC(year, month - 1 - offset, 1)).toISOString().slice(0, 7),
  );
};

const formatDayLabel = (date: Date, now: Date): string => {
  const key = toDateKey(date);
  if (key === toDateKey(now)) return "Today";
  if (key === toDateKey(new Date(now.getTime() - ONE_DAY_MS))) return "Yesterday";
  return formatShortDate(date);
};

const formatDayAndTime = (date: Date, now: Date): string =>
  `${formatDayLabel(date, now)}, ${formatTime(date)}`;

const formatDateTime = (date: Date): string => `${formatShortDate(date)}, ${formatTime(date)}`;

const getGreeting = (date: Date): string => {
  const currentHour = Number(hour.format(date));
  if (currentHour < 12) return "Good morning";
  if (currentHour < 17) return "Good afternoon";
  return "Good evening";
};

export {
  formatDateTime,
  formatDayAndTime,
  formatDayLabel,
  formatLongDate,
  formatMonthName,
  formatMonthYear,
  getDayRange,
  getMonthRange,
  getRecentMonthKeys,
  isMonthKey,
  formatNaira,
  formatShortDate,
  formatSignedNaira,
  formatTime,
  getGreeting,
  splitNaira,
  toDateKey,
  toMonthKey,
};
