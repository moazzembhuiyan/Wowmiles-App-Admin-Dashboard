"use client";

import { History, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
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
  useToast,
  type Column,
} from "@/components/ui";
import {
  adjustments,
  fmt,
  fmtSigned,
  flagged,
  loyaltyAgents,
  type Adjustment,
  type FlaggedItem,
  type LoyaltyAgent,
} from "@/features/admin/loyalty/data/loyalty";
import { AdjustmentDialog } from "./adjustment-dialog";

export type LoyaltyView = "balances" | "negative" | "adjustments" | "flagged";

const subtitles: Record<LoyaltyView, string> = {
  balances: "A reversal can take a balance negative and drop an agent a tier",
  negative: "A reversal can take a balance negative and drop an agent a tier",
  adjustments: "A reversal can take a balance negative and drop an agent a tier",
  flagged: "Nothing is credited while a booking sits here",
};

const tierFilters = ["All tiers", "Silver", "Gold", "Platinum"];
const raisedFilters = ["Any time", "Today", "Yesterday", "Earlier"];

export function LoyaltyHub({ view }: { view: LoyaltyView }) {
  const [agents, setAgents] = useState(loyaltyAgents);
  const [log, setLog] = useState<Adjustment[]>(adjustments);
  const [tier, setTier] = useState(tierFilters[0]);
  const [raised, setRaised] = useState(raisedFilters[0]);
  const [page, setPage] = useState(1);
  const [adjusting, setAdjusting] = useState<LoyaltyAgent | null>(null);
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();

  const negativeCount = agents.filter((a) => a.available < 0).length;
  const tabs = [
    { key: "balances", label: "Balances", count: "1,284", href: "/loyalty" },
    ...(view === "flagged" ? [] : [{ key: "negative", label: "Negative", count: negativeCount, href: "/loyalty/negative" }]),
    { key: "adjustments", label: "Adjustments", count: log.length + 39, href: "/loyalty/adjustments" },
    { key: "flagged", label: "Flagged", count: flagged.length, href: "/loyalty/flagged" },
  ];

  const q = search.trim().toLowerCase();

  const agentRows = useMemo(
    () =>
      agents.filter(
        (a) =>
          (view !== "negative" || a.available < 0) &&
          (tier === tierFilters[0] || a.tier === tier) &&
          (!q || `${a.name} ${a.agency}`.toLowerCase().includes(q)),
      ),
    [agents, view, tier, q],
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
    [raised, q],
  );

  const apply = (agent: LoyaltyAgent, delta: number, reason: string) => {
    setAgents((list) => list.map((a) => (a.id === agent.id ? { ...a, available: a.available + delta } : a)));
    setLog((l) => [
      { id: `n${l.length}`, date: "Today", agent: agent.name, agentId: agent.id, amount: delta, reason, by: "Amira Nasser" },
      ...l,
    ]);
    setAdjusting(null);
    show(`${fmtSigned(delta)} miles applied to ${agent.name}.`);
  };

  const balanceColumns: Column<LoyaltyAgent>[] = [
    {
      header: "Agent",
      cell: (a) => (
        <PrimaryCell title={a.name} sub={a.note ? `${a.agency} · ${a.note}` : a.agency} href={`/loyalty/${a.id}`} />
      ),
    },
    { header: "Available", cell: (a) => fmt(a.available) },
    { header: "Pending", cell: (a) => fmt(a.pending) },
    { header: "Status points", cell: (a) => fmt(a.statusPoints) },
    { header: "Tier", cell: (a) => <Pill tone={a.tierTone}>{a.tier}</Pill> },
  ];

  const adjustmentColumns: Column<Adjustment>[] = [
    { header: "Agent", cell: (a) => <PrimaryCell title={a.agent} sub={a.date} href={`/loyalty/${a.agentId}`} /> },
    {
      header: "Amount",
      cell: (a) => <span className={a.amount < 0 ? "font-medium text-error-ink" : "font-medium text-success-ink"}>{fmtSigned(a.amount)}</span>,
    },
    { header: "Reason", cell: (a) => a.reason },
    { header: "Made by", cell: (a) => a.by },
  ];

  const flaggedColumns: Column<FlaggedItem>[] = [
    { header: "Agent", cell: (f) => <PrimaryCell title={f.agent} sub={f.agency} href={`/loyalty/${f.agentId}`} /> },
    { header: "Why it was flagged", cell: (f) => f.why },
    { header: "Booking", cell: (f) => f.booking },
    { header: "Miles at risk", cell: (f) => fmt(f.milesAtRisk) },
    { header: "Raised", cell: (f) => f.raised },
  ];

  const filter =
    view === "flagged" ? (
      <FilterMenu heading="Raised" options={raisedFilters} value={raised} onChange={(v) => { setRaised(v); setPage(1); }} />
    ) : view === "adjustments" ? null : (
      <FilterMenu heading="Tier" options={tierFilters} value={tier} onChange={(v) => { setTier(v); setPage(1); }} />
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
          paging={{ page, onChange: setPage }}
          empty="Nothing flagged right now."
          summary={(shown, total) => `Showing ${shown} of ${total} flagged`}
        />
      ) : view === "adjustments" ? (
        <DataTable
          columns={adjustmentColumns}
          rows={adjustmentRows}
          rowKey={(a) => a.id}
          paging={{ page, onChange: setPage }}
          empty="No adjustments match your search."
          summary={(shown, total) => `Showing ${shown} of ${total + 39} adjustments`}
        />
      ) : (
        <DataTable
          columns={balanceColumns}
          rows={agentRows}
          rowKey={(a) => a.id}
          paging={{ page, onChange: setPage }}
          empty="No agents match your filters."
          summary={(shown, total) => (view === "negative" ? `Showing ${shown} of ${total} negative balances` : `Showing ${shown} of 1,284 agents${total < loyaltyAgents.length ? ` (${total} match)` : ""}`)}
          actions={(a) => (
            <RowActions
              viewHref={`/loyalty/${a.id}`}
              viewLabel={`View ledger for ${a.name}`}
              menuLabel={`More actions for ${a.name}`}
              items={[
                { label: "View ledger", icon: History, href: `/loyalty/${a.id}` },
                { label: "Make an adjustment", icon: SlidersHorizontal, onClick: () => setAdjusting(a) },
              ]}
            />
          )}
        />
      )}

      <AdjustmentDialog agent={adjusting} onClose={() => setAdjusting(null)} onApply={apply} />
      {toast}
    </PageBody>
  );
}

