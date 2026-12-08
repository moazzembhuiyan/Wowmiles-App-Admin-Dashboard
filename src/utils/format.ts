import dayjs from "dayjs";

/** Euro amounts come from the API in minor units (cents). */
export const eur = (minor?: number | null, digits = 0) =>
  minor == null
    ? "—"
    : `€${(minor / 100).toLocaleString("en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

export const miles = (n?: number | null) => (n == null ? "—" : `${n.toLocaleString("en-GB")} mi`);

export function compact(n?: number | null) {
  if (n == null) return "—";
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const date = (iso?: string | null) => (iso ? dayjs(iso).format("D MMM YYYY") : "—");
export const dateTime = (iso?: string | null) => (iso ? dayjs(iso).format("D MMM YYYY, HH:mm") : "—");

export function ageInDays(iso?: string | null) {
  if (!iso) return "now";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days < 1 ? "today" : plural(days, "day");
}

/** "pending_review" -> "Pending review" */
export const humanize = (value?: string | null) =>
  value ? value.replaceAll("_", " ").replace(/^\w/, (c) => c.toUpperCase()) : "—";

export const initials = (name?: string | null) =>
  (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";
