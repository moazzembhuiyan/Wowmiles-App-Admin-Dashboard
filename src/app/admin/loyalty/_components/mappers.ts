import type {
  AdjustmentRecord,
  FlaggedWallet,
  LedgerEntryRecord,
  LoyaltyAgentDetail,
  LoyaltyAgentRow,
  ShortfallRecord,
} from "@/redux/api/loyaltyApi";
import type { Adjustment, FlaggedItem, LedgerEntry, LoyaltyAgent, OpenShortfall, Tier } from "./types";

/** Mapping from main's src/features/admin/loyalty/api.ts, applied to RTK Query data. */

const date = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
const month = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "";

const tierOf = (name?: string | null): Tier =>
  name?.toLowerCase().startsWith("plat") ? "Platinum" : name?.toLowerCase().startsWith("gold") ? "Gold" : "Silver";

function shape(a: {
  id: string;
  name: string;
  agency: string | null | undefined;
  tier?: { name: string } | null;
  points: number;
  available: number;
  pending: number;
  lifetimeEarned: number;
  lifetimeRedeemed?: number;
  joinedAt?: string | null;
}): LoyaltyAgent {
  const tier = tierOf(a.tier?.name);
  return {
    id: a.id,
    name: a.name,
    agency: a.agency ?? "No agency",
    available: a.available,
    pending: a.pending,
    statusPoints: a.points,
    lifetimeEarned: a.lifetimeEarned,
    lifetimeRedeemed: a.lifetimeRedeemed ?? 0,
    tier,
    note: a.available < 0 ? `owes ${Math.abs(a.available)} miles` : undefined,
    tierTone: a.available < 0 ? "error" : tier === "Silver" ? "neutral" : "success",
    member: month(a.joinedAt),
  };
}

export const toAgent = (a: LoyaltyAgentRow): LoyaltyAgent =>
  shape({ id: a.id, name: a.name, agency: a.agency?.name, tier: a.tier, points: a.points, ...a.miles, joinedAt: a.joinedAt });

export function toAgentDetail(d: LoyaltyAgentDetail): LoyaltyAgent {
  const w = d.wallet ?? { available: 0, pending: 0, lifetimeEarned: 0, lifetimeRedeemed: 0 };
  return shape({ ...w, id: d.id, name: d.name, agency: d.agency?.name, tier: d.tier, points: d.points, joinedAt: d.joinedAt });
}

export const toLedgerEntry = (e: LedgerEntryRecord): LedgerEntry => ({
  id: e.id,
  date: date(e.createdAt),
  title: e.label,
  detail: e.sourceType.replace(/_/g, " "),
  amount: e.amount,
});

export const toAdjustment = (a: AdjustmentRecord): Adjustment => ({
  id: a.id,
  date: date(a.createdAt),
  agent: a.agent?.name ?? "Deleted user",
  agentId: a.agent?.id ?? "",
  amount: a.amount,
  reason: a.reason,
  by: a.actor?.name ?? "System",
});

/** Open shortfalls grouped by agent id. */
export function groupShortfalls(data: ShortfallRecord[] | undefined): Map<string, OpenShortfall[]> {
  const byAgent = new Map<string, OpenShortfall[]>();
  for (const s of data ?? []) {
    const id = typeof s.user === "string" ? s.user : s.user?._id;
    if (!id) continue;
    byAgent.set(id, [...(byAgent.get(id) ?? []), { id: s._id, amount: s.amount }]);
  }
  return byAgent;
}

const WHY: Record<string, string> = {
  negative: "Balance is below zero",
  shortfall: "Owes miles after a reversal or adjustment",
  mismatch: "Wallet does not match the ledger",
};

const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days <= 0 ? "Today" : days === 1 ? "Yesterday" : `${days} days ago`;
};

export const toFlagged = (w: FlaggedWallet, open: Map<string, OpenShortfall[]>): FlaggedItem => ({
  id: w.agent.id,
  agentId: w.agent.id,
  agent: w.agent.name,
  agency: w.agent.agencyName ?? "No agency",
  why:
    w.flags
      .map((f) =>
        f === "shortfall"
          ? `Open shortfall of ${w.openShortfallMiles.toLocaleString("en-GB")} miles after a reversal or adjustment. It stays open until an admin marks it recovered or written off${w.available > 0 ? `, even though the wallet has ${w.available.toLocaleString("en-GB")} available now` : ""}`
          : WHY[f],
      )
      .join(". ") || "Needs review",
  booking: "See ledger",
  milesAtRisk: w.openShortfallMiles || Math.max(0, -w.available),
  raised: ago(w.updatedAt),
  shortfalls: open.get(w.agent.id) ?? [],
});

/** RTK Query error for a missing record. */
export const isNotFound = (error: unknown) => (error as { status?: unknown } | undefined)?.status === 404;
