import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { Adjustment, FlaggedItem, LedgerEntry, LoyaltyAgent, OpenShortfall, Tier } from "./types";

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

type ApiAgentRow = {
  id: string;
  name: string;
  agency: { name: string } | null;
  tier: { name: string };
  points: number;
  miles: { available: number; pending: number; lifetimeEarned: number };
  joinedAt: string;
};

export type Balances = { agents: LoyaltyAgent[]; page: PageInfo };

export async function listBalances(paging: PageParams, negativeOnly = false, tier?: string): Promise<Balances> {
  const { data, meta } = await api<ApiAgentRow[]>("/admin/agents", {
    query: { ...paging, sort: negativeOnly ? "available" : "-available", negative: negativeOnly ? "true" : undefined, tier },
  });
  const agents = data.map((a) =>
    shape({ id: a.id, name: a.name, agency: a.agency?.name, tier: a.tier, points: a.points, ...a.miles, joinedAt: a.joinedAt }),
  );
  return { agents, page: pageInfo(meta, paging, agents.length) };
}

/** Number of wallets below zero, for the tab badge. */
export async function countNegative(): Promise<number> {
  const { meta } = await api<unknown[]>("/admin/agents", { query: { limit: 1, negative: "true" } });
  return (meta?.total as number | undefined) ?? 0;
}

type ApiAgentDetail = {
  id: string;
  name: string;
  agency: { name: string } | null;
  tier: { name: string };
  points: number;
  joinedAt: string;
  wallet: { available: number; pending: number; lifetimeEarned: number; lifetimeRedeemed: number } | null;
};
type ApiLedgerEntry = { id: string; label: string; amount: number; sourceType: string; createdAt: string };

export async function getAgentLedger(id: string): Promise<{ agent: LoyaltyAgent; entries: LedgerEntry[]; shortfalls: OpenShortfall[] } | null> {
  try {
    const [detail, ledger, shortfalls] = await Promise.all([
      api<ApiAgentDetail>(`/admin/agents/${encodeURIComponent(id)}`),
      api<ApiLedgerEntry[]>(`/admin/agents/${encodeURIComponent(id)}/ledger`, { query: { limit: 50 } }),
      getOpenShortfalls(id),
    ]);
    const d = detail.data;
    const w = d.wallet ?? { available: 0, pending: 0, lifetimeEarned: 0, lifetimeRedeemed: 0 };
    return {
      shortfalls,
      agent: shape({
        ...w,
        id: d.id,
        name: d.name,
        agency: d.agency?.name,
        tier: d.tier,
        points: d.points,
        joinedAt: d.joinedAt,
      }),
      entries: ledger.data.map((e) => ({
        id: e.id,
        date: date(e.createdAt),
        title: e.label,
        detail: e.sourceType.replace(/_/g, " "),
        amount: e.amount,
      })),
    };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

type ApiAdjustment = {
  id: string;
  createdAt: string;
  actor: { name: string } | null;
  agent: { id: string; name: string } | null;
  amount: number;
  reason: string;
};

export async function listAdjustments(paging: PageParams): Promise<{ adjustments: Adjustment[]; page: PageInfo }> {
  const { data, meta } = await api<ApiAdjustment[]>("/admin/adjustments", { query: { ...paging } });
  return {
    adjustments: data.map((a) => ({
      id: a.id,
      date: date(a.createdAt),
      agent: a.agent?.name ?? "Deleted user",
      agentId: a.agent?.id ?? "",
      amount: a.amount,
      reason: a.reason,
      by: a.actor?.name ?? "System",
    })),
    page: pageInfo(meta, paging, data.length),
  };
}

type ApiWallet = {
  agent: { id: string; name: string; agencyName: string | null };
  flags: ("negative" | "shortfall" | "mismatch")[];
  openShortfallMiles: number;
  available: number;
  updatedAt: string;
};

const WHY: Record<string, string> = {
  negative: "Balance is below zero",
  shortfall: "Owes miles after a reversal or adjustment",
  mismatch: "Wallet does not match the ledger",
};

const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days <= 0 ? "Today" : days === 1 ? "Yesterday" : `${days} days ago`;
};

export async function listFlagged(paging: PageParams): Promise<{ items: FlaggedItem[]; page: PageInfo }> {
  const { data, meta } = await api<ApiWallet[]>("/admin/wallets", { query: { ...paging, flagged: "true" } });
  const open = data.some((w) => w.flags.includes("shortfall")) ? await listOpenShortfalls() : new Map<string, OpenShortfall[]>();
  const items = data.map((w) => ({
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
  }));
  return { items, page: pageInfo(meta, paging, data.length) };
}

type ApiShortfall = { _id: string; amount: number; user: { _id: string } | string | null };

/** Open shortfalls grouped by agent id. Pass an agent id to fetch just that agent. */
async function listOpenShortfalls(agent?: string): Promise<Map<string, OpenShortfall[]>> {
  const { data } = await api<ApiShortfall[]>("/admin/shortfalls", { query: { status: "open", agent, limit: 100 } });
  const byAgent = new Map<string, OpenShortfall[]>();
  for (const s of data) {
    const id = typeof s.user === "string" ? s.user : s.user?._id;
    if (!id) continue;
    byAgent.set(id, [...(byAgent.get(id) ?? []), { id: s._id, amount: s.amount }]);
  }
  return byAgent;
}

export async function getOpenShortfalls(agent: string): Promise<OpenShortfall[]> {
  return (await listOpenShortfalls(agent)).get(agent) ?? [];
}
