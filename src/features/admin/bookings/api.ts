import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { Appeal, Booking, BookingStatus, BookingTab, Reversal, ReversalStatus, ReversalTab } from "./types";

const DAY = 86_400_000;

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
const fmtDateTime = (iso: string | null | undefined) =>
  iso
    ? `${new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, ${new Date(iso).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}`
    : "";
const daysSince = (iso: string | null | undefined) => (iso ? Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / DAY)) : 0);
const money = (minor: number, currency: string) => `${currency} ${Math.round(minor / 100).toLocaleString("en")}`;

const notFound = (e: unknown) => e instanceof ApiError && e.status === 404;

/* ---------- Reservations ---------- */

type ApiEvidence = { url: string; name?: string };
type ApiClaim = {
  id: string;
  publicId: string;
  status: string;
  title: string;
  supplierReference?: string;
  startDate?: string | null;
  endDate?: string | null;
  nights?: number | null;
  amountMinor: number;
  currency: string;
  amountEurMinor: number;
  estimatedMiles: number;
  awardedMiles: number;
  waitingDays: number | null;
  isOverdue: boolean;
  createdAt: string;
  reminders?: { count: number; lastAt: string | null; adminCount: number; adminLastAt: string | null };
  partnerInfo?: { name: string } | null;
  categoryInfo?: { name: string } | null;
  agent?: { name: string; agencyName: string | null; country?: string | null } | null;
  calc?: { miles: number; contributionEurMinor: number; ratePct: number; milesPerEur: number } | null;
  evidence?: ApiEvidence[];
};

function reminderText(r: ApiClaim["reminders"]) {
  if (!r) return "none yet";
  const parts: string[] = [];
  if (r.count) parts.push(`${r.count} automatic`);
  if (r.adminCount) parts.push(`${r.adminCount} by an admin${r.adminLastAt ? `, last ${fmtDate(r.adminLastAt)}` : ""}`);
  return parts.length ? parts.join(" and ") : "none yet";
}

export function toBooking(c: ApiClaim): Booking {
  const status: BookingStatus = c.status === "approved" ? "Confirmed" : c.isOverdue ? "Overdue" : "Awaiting supplier";
  const nights = c.nights ? ` · ${c.nights} night${c.nights === 1 ? "" : "s"}` : "";
  return {
    id: c.id,
    ref: c.publicId,
    agency: c.agent?.agencyName ?? "No agency",
    agencyCity: c.agent?.country ?? "",
    agent: c.agent?.name ?? "Unknown agent",
    property: c.title,
    supplier: c.partnerInfo?.name ?? "Unknown supplier",
    service: c.categoryInfo?.name ?? c.title,
    value: c.amountEurMinor / 100,
    paid: money(c.amountMinor, c.currency),
    miles: c.calc?.miles ?? (c.status === "approved" ? c.awardedMiles : c.estimatedMiles),
    commission: (c.calc?.contributionEurMinor ?? 0) / 100,
    ratePct: c.calc?.ratePct ?? 0,
    milesPerEur: c.calc?.milesPerEur ?? 10,
    waitingDays: c.waitingDays ?? 0,
    status,
    claimStatus: c.status,
    supplierRef: c.supplierReference ?? "",
    travel: c.startDate ? `${fmtDate(c.startDate)}${c.endDate ? ` to ${fmtDate(c.endDate)}` : ""}${nights}` : "Not given",
    registered: fmtDateTime(c.createdAt),
    file: c.evidence?.[0]?.name || (c.evidence?.length ? "evidence" : "No file uploaded"),
    fileUrl: c.evidence?.[0]?.url ?? "",
    reminders: reminderText(c.reminders),
  };
}

export type BookingQueue = {
  bookings: Booking[];
  counts: Record<BookingStatus, number>;
  appeals: number;
  reversals: number;
  page: PageInfo;
};

/** Pages only the active tab; the counts for every tab come from `meta.summary.tabs`. */
/** Reversals still to process, from the sidebar counts (the same number as the badge elsewhere). */
export async function countReversalsToProcess(): Promise<number> {
  const res = await api<{ loyalty?: { reversalsToProcess?: number } }>("/admin/counts").catch(() => null);
  return res?.data.loyalty?.reversalsToProcess ?? 0;
}

export async function listBookings(paging: PageParams, tab: BookingTab, supplier?: string): Promise<BookingQueue> {
  const [{ data, meta }, reversals] = await Promise.all([
    api<ApiClaim[]>("/admin/booking-claims", { query: { ...paging, tab, supplier } }),
    countReversalsToProcess(),
  ]);
  const tabs = (meta?.summary as { tabs?: Record<string, number> } | undefined)?.tabs ?? {};
  return {
    bookings: data.map(toBooking),
    counts: { Overdue: tabs.overdue ?? 0, "Awaiting supplier": tabs.awaiting ?? 0, Confirmed: tabs.confirmed ?? 0 },
    appeals: tabs.appeals ?? 0,
    reversals,
    page: pageInfo(meta, paging, data.length),
  };
}

export async function getBooking(id: string): Promise<Booking | null> {
  try {
    const { data } = await api<ApiClaim>(`/admin/booking-claims/${encodeURIComponent(id)}`);
    return toBooking(data);
  } catch (e) {
    if (notFound(e)) return null;
    throw e;
  }
}

/* ---------- Appeals ---------- */

type ApiAppeal = {
  id: string;
  claim: {
    id: string;
    publicId: string;
    status: string;
    amountMinor: number;
    currency: string;
    awardedMiles: number;
    partner?: { name: string } | null;
    timeline?: { type: string; at: string; note?: string }[];
    rejection?: { reasonCode?: string; details?: string; at?: string; evidence?: ApiEvidence[] } | null;
  };
  agent: { name: string; agencyName: string | null };
  reason: string;
  message?: string;
  status: string;
  decision: "for_agent" | "for_supplier" | "custom" | null;
  dueAt: string | null;
  createdAt: string;
  attachments?: ApiEvidence[];
};

const DECISION = { for_agent: "agent", for_supplier: "supplier", custom: "custom" } as const;

export function toAppeal(a: ApiAppeal): Appeal {
  const cancelled = a.claim.timeline?.filter((t) => ["cancelled", "rejected"].includes(t.type)).at(-1);
  const said = a.claim.rejection?.details || cancelled?.note || "No explanation was recorded.";
  return {
    id: a.id,
    ref: a.claim.publicId,
    agency: a.agent.agencyName ?? "No agency",
    agent: a.agent.name,
    supplier: a.claim.partner?.name ?? "Supplier",
    raised: fmtDate(a.createdAt),
    miles: a.claim.awardedMiles,
    agentValue: a.claim.amountMinor / 100,
    supplierValue: 0,
    waitingDays: daysSince(a.createdAt),
    status: a.status,
    rejectedOn: fmtDate(a.claim.rejection?.at ?? cancelled?.at),
    rejectedBy: "the supplier",
    reason: a.reason,
    supplierSaid: said,
    supplierFile: a.claim.rejection?.evidence?.[0]?.name ?? "No file",
    supplierUploaded: "",
    agentSaid: a.message || a.reason,
    agentFile: a.attachments?.[0]?.name ?? "No file",
    agentUploaded: `Uploaded ${fmtDate(a.createdAt)}`,
    decidable: a.status === "open",
    maxAward: a.claim.amountMinor / 100,
    currency: a.claim.currency,
    decision: a.status === "needs_evidence" ? "evidence" : a.decision ? DECISION[a.decision] : null,
  };
}

export async function listAppeals(paging: PageParams): Promise<{ appeals: Appeal[]; page: PageInfo }> {
  const { data, meta } = await api<ApiAppeal[]>("/admin/appeals", { query: { status: "pending", ...paging } });
  return { appeals: data.map(toAppeal), page: pageInfo(meta, paging, data.length) };
}

export async function getAppeal(id: string): Promise<Appeal | null> {
  try {
    const { data } = await api<ApiAppeal>(`/admin/appeals/${encodeURIComponent(id)}`);
    return toAppeal(data);
  } catch (e) {
    if (notFound(e)) return null;
    throw e;
  }
}

/* ---------- Reversals ---------- */

type ApiReversal = {
  claimId: string;
  claimPublicId: string;
  supplier: { name: string } | null;
  agent: { name: string; agencyName?: string | null } | null;
  cancelledAt: string | null;
  issuedMiles: number;
  recoveredMiles: number;
  status: "to_process" | "partly_recovered" | "completed";
  shortfall: { id: string; status: string } | null;
};

const REVERSAL_STATUS: Record<ApiReversal["status"], ReversalStatus> = {
  to_process: "To process",
  partly_recovered: "Partly recovered",
  completed: "Completed",
};

export type ReversalQueue = {
  reversals: Reversal[];
  counts: Record<"To process" | "Partly recovered" | "Completed", number>;
  page: PageInfo;
};

export async function listReversals(paging: PageParams, tab?: ReversalTab): Promise<ReversalQueue> {
  const { data, meta } = await api<ApiReversal[]>("/admin/reversals", { query: { ...paging, status: tab } });
  const s = (meta?.summary ?? {}) as { toProcess?: number; partlyRecovered?: number; completed?: number };
  return {
    reversals: data.map((r) => ({
      id: r.claimId,
      ref: r.claimPublicId,
      agency: r.agent?.agencyName ?? r.agent?.name ?? "",
      supplier: r.supplier?.name ?? "Supplier",
      issued: r.issuedMiles,
      unspent: r.recoveredMiles,
      // Credit back to the supplier at the default 10 miles per euro.
      credit: r.recoveredMiles / 10,
      status: REVERSAL_STATUS[r.status],
      cancelled: fmtDate(r.cancelledAt),
      shortfallId: r.status !== "completed" ? (r.shortfall?.id ?? null) : null,
    })),
    counts: {
      "To process": s.toProcess ?? 0,
      "Partly recovered": s.partlyRecovered ?? 0,
      Completed: s.completed ?? 0,
    },
    page: pageInfo(meta, paging, data.length),
  };
}
