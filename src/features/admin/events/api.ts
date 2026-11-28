import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { AttendanceData, Attendee, EventFormValues, EventKpi, EventRow, EventStatus } from "./types";

type ApiEvent = {
  _id: string;
  title: string;
  venue?: string;
  city?: string;
  isOnline?: boolean;
  sponsor?: string;
  sponsorSupplier?: { name: string } | string | null;
  organiser?: { name: string } | null;
  startsAt: string;
  endsAt: string;
  status: "draft" | "published" | "cancelled" | "ended";
  milesOnAttendance: number;
  budgetEurMinor: number | null;
  awardedMiles: number;
  awardedCount: number;
  awardedEurMinor: number;
  overLimit: boolean;
  award: { mode: "fixed" | "range"; fixedMiles: number | null; minMiles: number | null; maxMiles: number | null; stepMiles: number | null };
};

type ApiEventDetail = ApiEvent & { type?: string; sponsor?: string };

type ApiRegistration = {
  _id: string;
  status: "registered" | "attended" | "cancelled";
  attendedAt?: string | null;
  awardedMiles: number | null;
  agent: { name?: string; agencyName?: string; tier?: string } | null;
};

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

export async function listEvents(paging: PageParams): Promise<{ rows: EventRow[]; kpis: EventKpi[]; page: PageInfo }> {
  const { data, meta } = await api<ApiEvent[]>("/admin/events", { query: { ...paging } });
  const rows = data.map(toEventRow);
  const summary = (meta?.summary ?? {}) as { budgetEurMinor?: number; awardedMiles?: number };
  const live = rows.filter((r) => r.status === "Live");
  const over = rows.filter((r) => r.status === "Over limit").length;
  const eur = (minor: number) => `€${Math.round(minor / 100).toLocaleString("en-GB")}`;
  return {
    rows,
    page: pageInfo(meta, paging, data.length),
    kpis: [
      { label: "Live events", value: String(live.length), sub: live[0] ? `${live[0].name} is running now` : "None running now", tone: "ink" },
      { label: "Budget committed", value: eur(summary.budgetEurMinor ?? 0), sub: "across all events", tone: "ink" },
      { label: "Miles awarded", value: (summary.awardedMiles ?? 0).toLocaleString("en-GB"), sub: "across all events", tone: "ink" },
      { label: "Over budget", value: String(over), sub: over === 1 ? "1 event" : `${over} events`, tone: over ? "error" : "ink" },
    ],
  };
}

export async function getEvent(id: string): Promise<EventRow> {
  const { data } = await api<ApiEvent>(`/events/${id}`);
  return toEventRow(data);
}

const TYPE_LABEL: Record<string, string> = { trade_fair: "Trade fair", workshop: "Workshop", webinar: "Webinar" };

/** Form values for editing an event, in the shape `NewEventForm` expects. */
export async function getEventForEdit(id: string): Promise<EventFormValues | null> {
  try {
    const { data: e } = await api<ApiEventDetail>(`/events/${id}`);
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
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function getAttendance(id: string): Promise<AttendanceData> {
  const { data, meta } = await api<ApiRegistration[]>(`/events/${id}/registrations`, { query: { limit: 100 } });
  const summary = (meta?.summary ?? {}) as { attended?: number; awardedMiles?: number };
  const attendees: Attendee[] = data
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
