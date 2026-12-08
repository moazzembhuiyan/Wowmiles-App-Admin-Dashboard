"use client";

import { Ban, CircleCheck, History, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { useUrlParams } from "@/lib/use-url-params";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  DataTable,
  FilterMenu,
  PageBody,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  ServerPager,
  useToast,
  type Column,
} from "@/components/ui";
import type { PageInfo } from "@/lib/paging";
import { useLoyaltyActions } from "./actions";
import { fmt, fmtSigned, type Adjustment, type FlaggedItem, type LoyaltyAgent } from "./types";
import { AdjustmentDialog } from "./adjustment-dialog";
import { ShortfallDialog, type ShortfallTarget } from "./shortfall-dialog";

export type LoyaltyView = "balances" | "negative" | "adjustments" | "flagged";

const subtitles: Record<LoyaltyView, string> = {
  balances: "A reversal can take a balance negative and drop an agent a tier",
  negative: "A reversal can take a balance negative and drop an agent a tier",
  adjustments: "A reversal can take a balance negative and drop an agent a tier",
  flagged: "Nothing is credited while a booking sits here",
};

const tierFilters = ["All tiers", "Silver", "Gold", "Platinum"];
const raisedFilters = ["Any time", "Today", "Yesterday", "Earlier"];

type HubProps = {
  view: LoyaltyView;
  agents?: LoyaltyAgent[];
  adjustments?: Adjustment[];
  flagged?: FlaggedItem[];
  /** Server paging for the current view; `page.total` is the true number of rows. */
  page: PageInfo;
  negativeCount?: number;
  tier?: string;
};

export function LoyaltyHub({ view, agents = [], adjustments: log = [], flagged = [], page, negativeCount = 0, tier: tierParam }: HubProps) {
  const { adjustBalance, resolveShortfalls } = useLoyaltyActions();
  const { set } = useUrlParams();
  const tier = tierFilters.find((t) => t.toLowerCase() === tierParam) ?? tierFilters[0];
  const [raised, setRaised] = useState(raisedFilters[0]);
  const [adjusting, setAdjusting] = useState<LoyaltyAgent | null>(null);
  const [resolving, setResolving] = useState<ShortfallTarget | null>(null);
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();

  const tabs = [
    { key: "balances", label: "Balances", href: "/admin/loyalty" },
    ...(view === "flagged" ? [] : [{ key: "negative", label: "Negative", count: negativeCount, href: "/admin/loyalty/negative" }]),
    { key: "adjustments", label: "Adjustments", count: view === "adjustments" ? page.total : undefined, href: "/admin/loyalty/adjustments" },
    { key: "flagged", label: "Flagged", count: view === "flagged" ? page.total : undefined, href: "/admin/loyalty/flagged" },
  ];

  const q = search.trim().toLowerCase();

  const agentRows = useMemo(
    () =>
      agents.filter(
        (a) =>
          (view !== "negative" || a.available < 0) &&
          (!q || `${a.name} ${a.agency}`.toLowerCase().includes(q)),
      ),
    [agents, view, q],
  );
  const adjustmentRows = useMemo(
    () => log.filter((a) => !q || `${a.agent} ${a.reason}`.toLowerCase().includes(q)),
    [log, q],
  );
  const flaggedRows = useMemo(
    () =>
      flagged.filter((f) => {
        const okRaised =
          raised === raisedFilters[0] ||
          (raised === "Earlier" ? !["Today", "Yesterday"].includes(f.raised) : f.raised === raised);
        return okRaised && (!q || `${f.agent} ${f.why} ${f.booking}`.toLowerCase().includes(q));
      }),
    [flagged, raised, q],
  );

  const apply = async (agent: LoyaltyAgent, delta: number, reason: string, note: string, key: string) => {
    const res = await adjustBalance(agent.id, delta, reason, note, key);
    if (!res.ok) return show(res.error);
    setAdjusting(null);
    show(`${fmtSigned(delta)} miles applied to ${agent.name}.`);
  };

  const resolve = async (t: ShortfallTarget, note: string) => {
    const res = await resolveShortfalls(t.shortfalls.map((x) => x.id), t.resolution, note);
    if (!res.ok) return show(res.error);
    setResolving(null);
    show(`Shortfall for ${t.agent} ${t.resolution === "write_off" ? "written off" : "marked recovered"}.`);
  };

  const balanceColumns: Column<LoyaltyAgent>[] = [
    {
      header: "Agent",
      cell: (a) => (
        <PrimaryCell title={a.name} sub={a.note ? `${a.agency} · ${a.note}` : a.agency} href={`/admin/loyalty/${a.id}`} />
      ),
    },
    { header: "Available", cell: (a) => fmt(a.available) },
    { header: "Pending", cell: (a) => fmt(a.pending) },
    { header: "Status points", cell: (a) => fmt(a.statusPoints) },
    { header: "Tier", cell: (a) => <Pill tone={a.tierTone}>{a.tier}</Pill> },
  ];

  const adjustmentColumns: Column<Adjustment>[] = [
    { header: "Agent", cell: (a) => <PrimaryCell title={a.agent} sub={a.date} href={`/admin/loyalty/${a.agentId}`} /> },
    {
      header: "Amount",
      cell: (a) => <span className={a.amount < 0 ? "font-medium text-error-ink" : "font-medium text-success-ink"}>{fmtSigned(a.amount)}</span>,
    },
    { header: "Reason", cell: (a) => a.reason },
    { header: "Made by", cell: (a) => a.by },
  ];

  const flaggedColumns: Column<FlaggedItem>[] = [
    { header: "Agent", cell: (f) => <PrimaryCell title={f.agent} sub={f.agency} href={`/admin/loyalty/${f.agentId}`} /> },
    { header: "Why it was flagged", cell: (f) => f.why },
    { header: "Booking", cell: (f) => f.booking },
    { header: "Miles at risk", cell: (f) => fmt(f.milesAtRisk) },
    { header: "Raised", cell: (f) => f.raised },
  ];

  const filter =
    view === "flagged" ? (
      <FilterMenu heading="Raised" options={raisedFilters} value={raised} onChange={setRaised} />
    ) : view === "adjustments" ? null : (
      <FilterMenu heading="Tier" options={tierFilters} value={tier} onChange={(v) => set({ tier: v === tierFilters[0] ? undefined : v.toLowerCase() })} />
    );

  return (
    <PageBody>
      <PageMeta title="Loyalty" subtitle={subtitles[view]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs label="Loyalty views" tabs={tabs} value={view} />
        {filter}
      </div>

      {view === "flagged" ? (
        <DataTable
          columns={flaggedColumns}
          rows={flaggedRows}
          rowKey={(f) => f.id}
          empty="Nothing flagged right now."
          actions={(f) =>
            f.shortfalls.length > 0 ? (
              <RowActions
                viewHref={`/admin/loyalty/${f.agentId}`}
                viewLabel={`View ledger for ${f.agent}`}
                menuLabel={`More actions for ${f.agent}`}
                items={[
                  { label: "View ledger", icon: History, href: `/admin/loyalty/${f.agentId}` },
                  { label: "Mark recovered", icon: CircleCheck, onClick: () => setResolving({ agent: f.agent, shortfalls: f.shortfalls, resolution: "recovered" }) },
                  { label: "Write off", icon: Ban, danger: true, onClick: () => setResolving({ agent: f.agent, shortfalls: f.shortfalls, resolution: "write_off" }) },
                ]}
              />
            ) : (
              <RowActions viewHref={`/admin/loyalty/${f.agentId}`} viewLabel={`View ledger for ${f.agent}`} menuLabel={`More actions for ${f.agent}`} items={[{ label: "View ledger", icon: History, href: `/admin/loyalty/${f.agentId}` }]} />
            )
          }
        />
      ) : view === "adjustments" ? (
        <DataTable
          columns={adjustmentColumns}
          rows={adjustmentRows}
          rowKey={(a) => a.id}
          empty="No adjustments match your search."
        />
      ) : (
        <DataTable
          columns={balanceColumns}
          rows={agentRows}
          rowKey={(a) => a.id}
          empty={view === "negative" ? "No negative balances." : "No agents match your filters."}
          actions={(a) => (
            <RowActions
              viewHref={`/admin/loyalty/${a.id}`}
              viewLabel={`View ledger for ${a.name}`}
              menuLabel={`More actions for ${a.name}`}
              items={[
                { label: "View ledger", icon: History, href: `/admin/loyalty/${a.id}` },
                { label: "Make an adjustment", icon: SlidersHorizontal, onClick: () => setAdjusting(a) },
              ]}
            />
          )}
        />
      )}

      <ServerPager info={page} noun={view === "flagged" ? "flagged wallets" : view === "adjustments" ? "adjustments" : view === "negative" ? "negative balances" : "agents"} />

      <AdjustmentDialog agent={adjusting} onClose={() => setAdjusting(null)} onApply={apply} />
      <ShortfallDialog target={resolving} onClose={() => setResolving(null)} onConfirm={resolve} />
      {toast}
    </PageBody>
  );
}

