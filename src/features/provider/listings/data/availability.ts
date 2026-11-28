export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const weekdayNames = ["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"];

export type BlockedDate = {
  id: string;
  /** ISO dates (yyyy-mm-dd), inclusive. */
  from: string;
  to: string;
  reason: string;
};

export type Availability = {
  /** Indexes into `weekdays` that the listing runs on. */
  days: number[];
  departure: string;
  places: number;
  noticeHours: number;
  blocked: BlockedDate[];
};

export const noticeOptions = [12, 24, 48, 72, 168];

export const defaultAvailability: Availability = {
  days: [0, 1, 2, 3, 5, 6],
  departure: "15:30",
  places: 12,
  noticeHours: 48,
  blocked: [
    { id: "b1", from: "2026-11-14", to: "2026-11-16", reason: "Vehicles booked for a private group" },
    { id: "b2", from: "2026-11-28", to: "2026-11-28", reason: "Maintenance" },
    { id: "b3", from: "2026-12-24", to: "2026-12-26", reason: "Holiday rates apply — not redeemable" },
  ],
};

export const monthSummary = {
  label: "November 2026",
  placesTaken: 34,
  placesTotal: 240,
  departures: 11,
  declined: 2,
  nextDeparture: { date: "14 Nov", guests: 2 },
};

const full = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** "28 Nov 2026" for one day, "14 – 16 Nov 2026" within a month, "30 Nov – 2 Dec 2026" across months. */
export function formatRange(from: string, to: string) {
  if (from === to) return full.format(parse(from));
  const [a, b] = [parse(from), parse(to)];
  if (a.getUTCFullYear() !== b.getUTCFullYear()) return `${full.format(a)} – ${full.format(b)}`;
  if (a.getUTCMonth() !== b.getUTCMonth()) return `${dayMonth.format(a)} – ${full.format(b)}`;
  return `${a.getUTCDate()} – ${full.format(b)}`;
}

/** Collapses weekday indexes into "Mon – Thu, Sat, Sun". Runs of three or more become a range. */
export function formatDays(days: number[]) {
  if (days.length === 0) return "No days selected";
  const sorted = [...days].sort((x, y) => x - y);
  const parts: string[] = [];
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    if (j - i >= 2) parts.push(`${weekdays[sorted[i]]} – ${weekdays[sorted[j]]}`);
    else for (let k = i; k <= j; k++) parts.push(weekdays[sorted[k]]);
    i = j + 1;
  }
  return parts.join(", ");
}

/** Names the weekdays the listing skips, e.g. "No Fridays". */
export function formatExcluded(days: number[]) {
  const off = weekdayNames.filter((_, i) => !days.includes(i));
  if (off.length === 0) return "Runs every day";
  if (off.length > 2) return `${off.length} days off`;
  return `No ${off.join(" or ")}`;
}

export function formatNotice(hours: number) {
  if (hours >= 168) return "1 week";
  return hours > 24 && hours % 24 === 0 ? `${hours / 24} days` : `${hours} hours`;
}
