import type { ApiResponse } from "@/redux/api/baseApi";
import type { ApiEvent, ApiRegistration, EventsSummary, RegistrationsSummary } from "@/redux/api/eventsApi";
import type { AttendanceData, Attendee, EventFormValues, EventKpi, EventRow, EventStatus } from "./types";

const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "UTC", ...o });

function dates(startsAt: string, endsAt: string): string {
  const a = fmt(startsAt, { day: "numeric", month: "short" });
  const b = fmt(endsAt, { day: "numeric", month: "short" });
  if (a === b) return a;
  if (fmt(startsAt, { month: "short" }) === fmt(endsAt, { month: "short" })) return `${fmt(startsAt, { day: "numeric" })}–${b}`;
  return `${a} – ${b}`;
}

function status(e: ApiEvent): EventStatus {
  if (e.status === "cancelled") return "Cancelled";
  if (e.status === "ended") return "Closed";
  if (e.overLimit) return "Over limit";
  const now = Date.now();
  if (e.status === "published" && new Date(e.startsAt).getTime() <= now && new Date(e.endsAt).getTime() >= now) return "Live";
  return "Scheduled";
}

export function toEventRow(e: ApiEvent): EventRow {
  const sponsor = (typeof e.sponsorSupplier === "object" && e.sponsorSupplier?.name) || e.sponsor || e.organiser?.name || "Wowmiles";
  const award = e.award;
  const fixed = award.fixedMiles ?? e.milesOnAttendance;
  return {
    id: e._id,
    name: e.title,
    venue: e.isOnline ? "Online" : [e.venue, e.city].filter(Boolean).join(", ") || "—",
    sponsor,
    dates: dates(e.startsAt, e.endsAt),
    budget: Math.round((e.budgetEurMinor ?? 0) / 100),
    awarded: Math.round((e.awardedEurMinor ?? 0) / 100),
    status: status(e),
    award:
      award.mode === "range"
        ? { min: award.minMiles ?? 100, max: award.maxMiles ?? 1000, step: award.stepMiles ?? 100 }
        : { min: fixed, max: fixed, step: 1 },
    awardedMiles: e.awardedMiles ?? 0,
    awardedCount: e.awardedCount ?? 0,
  };
}

export function eventList(res: ApiResponse<ApiEvent[]>): { rows: EventRow[]; kpis: EventKpi[] } {
  const rows = res.data.map(toEventRow);
  const summary = (res.meta?.summary ?? {}) as EventsSummary;
  const live = rows.filter((r) => r.status === "Live");
  const over = rows.filter((r) => r.status === "Over limit").length;
  const eur = (minor: number) => `€${Math.round(minor / 100).toLocaleString("en-GB")}`;
  return {
    rows,
    kpis: [
      { label: "Live events", value: String(live.length), sub: live[0] ? `${live[0].name} is running now` : "None running now", tone: "ink" },
      { label: "Budget committed", value: eur(summary.budgetEurMinor ?? 0), sub: "across all events", tone: "ink" },
      { label: "Miles awarded", value: (summary.awardedMiles ?? 0).toLocaleString("en-GB"), sub: "across all events", tone: "ink" },
      { label: "Over budget", value: String(over), sub: over === 1 ? "1 event" : `${over} events`, tone: over ? "error" : "ink" },
    ],
  };
}

const TYPE_LABEL: Record<string, string> = { trade_fair: "Trade fair", workshop: "Workshop", webinar: "Webinar" };

/** Form values for editing an event, in the shape `NewEventForm` expects. */
export function toEventForm(e: ApiEvent): EventFormValues {
  return {
    id: e._id,
    name: e.title,
    type: TYPE_LABEL[e.type ?? ""] ?? "Roadshow",
    venue: e.venue ?? "",
    starts: e.startsAt.slice(0, 10),
    ends: e.endsAt.slice(0, 10),
    sponsor: e.sponsor || "Wowmiles",
    miles: String(e.milesOnAttendance),
    budget: String(Math.round((e.budgetEurMinor ?? 0) / 100)),
  };
}

export function toAttendance(res: ApiResponse<ApiRegistration[]>): AttendanceData {
  const summary = (res.meta?.summary ?? {}) as RegistrationsSummary;
  const attendees: Attendee[] = res.data
    .filter((r) => r.status !== "cancelled")
    .map((r) => ({
      id: r._id,
      name: r.agent?.name ?? "Agent",
      tier: r.agent?.tier ? r.agent.tier[0].toUpperCase() + r.agent.tier.slice(1) : "—",
      agency: r.agent?.agencyName ?? "—",
      checkedIn: r.attendedAt ? new Date(r.attendedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "Not yet",
      miles: r.status === "attended" ? r.awardedMiles : null,
    }));
  return { attendees, attended: summary.attended ?? 0, awardedMiles: summary.awardedMiles ?? 0 };
}

export const isNotFound = (error: unknown) => {
  const s = (error as { status?: unknown } | undefined)?.status;
  return s === 404 || s === 400;
};
