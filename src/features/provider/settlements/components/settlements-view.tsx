"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { FilterMenu, PillTabs, useToast } from "@/components/ui";
import {
  ALL_PERIODS,
  quarterOf,
  type SettlementRun,
  type SettlementStat,
  type SettlementStatus,
} from "@/features/provider/settlements/data/settlements";
import { SettlementStats } from "./settlement-stats";
import { SettlementsTable } from "./settlements-table";

type StatusTab = "all" | SettlementStatus;

const tabLabels: { key: StatusTab; label: string }[] = [
  { key: "all", label: "All runs" },
  { key: "Open", label: "Open" },
  { key: "Closed", label: "Closed" },
];

export function SettlementsView({ runs, stats }: { runs: SettlementRun[]; stats: SettlementStat[] }) {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [tab, setTab] = useState<StatusTab>("all");
  const [quarter, setQuarter] = useState(ALL_PERIODS);
  const [page, setPage] = useState(1);

  const tabs = tabLabels.map((t) => ({
    ...t,
    count: t.key === "all" ? runs.length : runs.filter((r) => r.status === t.key).length,
  }));
  const quarterOptions = useMemo(() => [ALL_PERIODS, ...Array.from(new Set(runs.map(quarterOf)))], [runs]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return runs.filter(
      (r) =>
        (tab === "all" || r.status === tab) &&
        (quarter === ALL_PERIODS || quarterOf(r) === quarter) &&
        (!q || `${r.period} ${r.reference}`.toLowerCase().includes(q)),
    );
  }, [runs, search, tab, quarter]);

  return (
    <>
      <SettlementStats stats={stats} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Settlement status"
          tabs={tabs}
          value={tab}
          onChange={(key) => {
            setTab(key as StatusTab);
            setPage(1);
          }}
        />
        <FilterMenu
          heading="Period"
          options={quarterOptions}
          value={quarter}
          onChange={(value) => {
            setQuarter(value);
            setPage(1);
          }}
        />
      </div>
      <SettlementsTable rows={rows} page={page} onPageChange={setPage} onToast={show} />
      {toast}
    </>
  );
}
