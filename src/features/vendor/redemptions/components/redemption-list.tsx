"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, PillTabs, PrimaryCell, StatCard, type Column } from "@/components/ui";
import { STATUS_TONE, eur, type RedemptionStatus, type RedemptionSummary, type SupplierRedemption } from "../types";

type Tab = "all" | RedemptionStatus;

const TAB_LABELS: { key: Tab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "Awaiting provider", label: "In progress" },
  { key: "Confirmed", label: "Confirmed" },
  { key: "Fulfilled", label: "Fulfilled" },
  { key: "Refunded", label: "Refunded" },
];

const muted = (text: string) => <span className="text-ink-tertiary">{text}</span>;

const columns: Column<SupplierRedemption>[] = [
  { header: "Redemption", cell: (r) => <PrimaryCell title={r.id} sub={r.date} /> },
  { header: "Reward", cell: (r) => r.reward },
  { header: "Agent", cell: (r) => <PrimaryCell title={r.agent} sub={`${r.agency} · ${r.tier}`} /> },
  { header: "Total miles", cell: (r) => muted(r.totalMiles.toLocaleString("en")) },
  { header: "You funded", cell: (r) => `${r.fundedMiles.toLocaleString("en")} · ${eur(r.fundedEur)}` },
  { header: "Status", cell: (r) => <Pill tone={STATUS_TONE[r.status]}>{r.status}</Pill> },
];

/** Redemptions that spent miles this supplier funded. Read-only. */
export function RedemptionList({ redemptions, summary }: { redemptions: SupplierRedemption[]; summary: RedemptionSummary }) {
  const { search } = useGlobalSearch();
  const [tab, setTab] = useState<Tab>("all");
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return redemptions.filter(
      (r) => (tab === "all" || r.status === tab) && (!q || `${r.id} ${r.reward} ${r.agent} ${r.agency}`.toLowerCase().includes(q)),
    );
  }, [redemptions, search, tab]);

  const tabs = TAB_LABELS.map((t) => ({
    ...t,
    count: t.key === "all" ? redemptions.length : redemptions.filter((r) => r.status === t.key).length,
  }));

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Redemptions" value={summary.redemptions} sub="Spending your miles" />
        <StatCard label="Miles you funded" value={summary.fundedMiles.toLocaleString("en")} sub={eur(summary.fundedEur)} />
        <StatCard label="Refunded" value={summary.refundedMiles.toLocaleString("en")} sub="Miles returned to your balance" />
        <StatCard label="In progress" value={redemptions.filter((r) => r.status === "Awaiting provider").length} sub="Waiting on the provider" />
      </div>
      <PillTabs
        label="Redemption status"
        tabs={tabs}
        value={tab}
        onChange={(key) => {
          setTab(key as Tab);
          setPage(1);
        }}
      />
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        empty={search.trim() ? "No redemptions match your search" : "No redemptions in this view"}
        paging={{ page, onChange: setPage }}
        noun="redemptions"
      />
    </>
  );
}
