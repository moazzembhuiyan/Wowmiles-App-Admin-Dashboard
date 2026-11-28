"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { Callout, Input, PageBody } from "@/components/ui";
import type { DashboardData } from "@/features/admin/dashboard/types";
import { AttentionList } from "./attention-list";
import { FundHealthCard } from "./fund-health-card";
import { MetricCard } from "./metric-card";

const COLLAPSED_COUNT = 5;

export function DashboardOverview({ metrics, attention: attentionItems, fundHealth }: DashboardData) {
  const { search, setSearch } = useGlobalSearch();
  const [showAll, setShowAll] = useState(false);

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (query) {
      return attentionItems.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(query));
    }
    return showAll ? attentionItems : attentionItems.slice(0, COLLAPSED_COUNT);
  }, [search, showAll, attentionItems]);

  return (
    <PageBody>
      <div className="md:hidden">
        <Input
          icon={Search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search bookings, agencies…"
          aria-label="Search bookings and agencies"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <AttentionList
          items={visibleItems}
          showAll={showAll}
          onToggleShowAll={() => setShowAll((value) => !value)}
          search={search}
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
          <FundHealthCard rows={fundHealth} />
          <Callout tone="brand" title="Miles never expire">
            Outstanding miles stay a liability until redeemed. Breakage cannot be assumed.
          </Callout>
        </div>
      </div>
    </PageBody>
  );
}
