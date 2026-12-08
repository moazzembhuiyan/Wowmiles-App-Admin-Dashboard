import type { AppealRecord, BookingClaim, BookingTabCounts, ReversalRecord, ReversalSummary } from "@/redux/api/bookingsApi";
import type { Appeal, Booking, BookingStatus, Reversal, ReversalStatus } from "./types";

/** Mapping from main's src/features/admin/bookings/api.ts, applied to RTK Query data. */

const DAY = 86_400_000;

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
const fmtDateTime = (iso: string | null | undefined) =>
  iso
    ? `${new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, ${new Date(iso).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}`
    : "";
const daysSince = (iso: string | null | undefined) => (iso ? Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / DAY)) : 0);
const money = (minor: number, currency: string) => `${currency} ${Math.round(minor / 100).toLocaleString("en")}`;

/* ---------- Reservations ---------- */

function reminderText(r: BookingClaim["reminders"]) {
  if (!r) return "none yet";
  const parts: string[] = [];
  if (r.count) parts.push(`${r.count} automatic`);
  if (r.adminCount) parts.push(`${r.adminCount} by an admin${r.adminLastAt ? `, last ${fmtDate(r.adminLastAt)}` : ""}`);
  return parts.length ? parts.join(" and ") : "none yet";
}

export function toBooking(c: BookingClaim): Booking {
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

/** Totals for every tab, from `meta.summary.tabs`. */
export function bookingTabCounts(meta: Record<string, unknown> | undefined) {
  const tabs = ((meta?.summary as { tabs?: BookingTabCounts } | undefined)?.tabs ?? {}) as BookingTabCounts;
  return {
    counts: { Overdue: tabs.overdue ?? 0, "Awaiting supplier": tabs.awaiting ?? 0, Confirmed: tabs.confirmed ?? 0 } as Record<BookingStatus, number>,
    appeals: tabs.appeals ?? 0,
  };
}

/** Reversals still to process, from the sidebar counts (the same number as the badge elsewhere). */
export const reversalsToProcess = (counts: unknown) =>
  (counts as { loyalty?: { reversalsToProcess?: number } } | undefined)?.loyalty?.reversalsToProcess ?? 0;

/* ---------- Appeals ---------- */

const DECISION = { for_agent: "agent", for_supplier: "supplier", custom: "custom" } as const;

export function toAppeal(a: AppealRecord): Appeal {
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

/* ---------- Reversals ---------- */

const REVERSAL_STATUS: Record<ReversalRecord["status"], ReversalStatus> = {
  to_process: "To process",
  partly_recovered: "Partly recovered",
  completed: "Completed",
};

export function toReversal(r: ReversalRecord): Reversal {
  return {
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
  };
}

export function reversalCounts(meta: Record<string, unknown> | undefined) {
  const s = (meta?.summary ?? {}) as ReversalSummary;
  return {
    "To process": s.toProcess ?? 0,
    "Partly recovered": s.partlyRecovered ?? 0,
    Completed: s.completed ?? 0,
  };
}

/** RTK Query error for a missing record. */
export const isNotFound = (error: unknown) => (error as { status?: unknown } | undefined)?.status === 404;
