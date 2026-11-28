"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { FilterMenu, PillTabs, useToast } from "@/components/ui";
import {
  quarterOf,
  quarterOptions,
  settlementRuns,
  type SettlementStatus,
} from "@/features/provider/settlements/data/settlements";
import { SettlementStats } from "./settlement-stats";
import { SettlementsTable } from "./settlements-table";

type StatusTab = "all" | SettlementStatus;

const tabLabels: { key: StatusTab; label: string }[] = [
  { key: "all", label: "All runs" },
  { key: "Open", label: "Open" },
  { key: "Paid", label: "Paid" },
];

const countFor = (key: StatusTab) =>
  key === "all" ? settlementRuns.length : settlementRuns.filter((r) => r.status === key).length;

const tabs = tabLabels.map((t) => ({ ...t, count: countFor(t.key) }));

export function SettlementsView() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [tab, setTab] = useState<StatusTab>("all");
  const [quarter, setQuarter] = useState(quarterOptions[0]);
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return settlementRuns.filter(
      (r) =>
        (tab === "all" || r.status === tab) &&
        (quarter === quarterOptions[0] || quarterOf(r.month) === quarter) &&
        (!q || `${r.period} ${r.reference}`.toLowerCase().includes(q)),
    );
  }, [search, tab, quarter]);

  return (
    <>
      <SettlementStats />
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
