"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { ServerPager } from "@/components/ui";
import type { PageParams } from "@/lib/paging";
import { useGetSupplierClaimsQuery } from "@/redux/api/vendor/reservationsApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { RESERVATION_TABS, toReservationPage, type ReservationTab } from "./mappers";
import { ReservationList } from "./reservation-list";

/**
 * Loads one page of reservations. With no `?tab=` it starts on "awaiting" and, if that tab is empty,
 * moves to the first tab that has rows (the OLD `loadWithDefaultTab`).
 */
export function ReservationsContainer({ explicitTab, paging }: { explicitTab?: ReservationTab; paging: PageParams }) {
  const [fallbackTab, setFallbackTab] = useState<ReservationTab | null>(null);
  const tab = explicitTab ?? fallbackTab ?? RESERVATION_TABS[0];
  const { data, isLoading, isError, error, refetch } = useGetSupplierClaimsQuery({ tab, ...paging });

  const result = data ? toReservationPage(data, paging) : null;

  if (result && !explicitTab && !fallbackTab && result.counts[tab] === 0) {
    const next = RESERVATION_TABS.find((t) => result.counts[t] > 0);
    if (next && next !== tab) setFallbackTab(next);
  }

  if (isLoading || (result && !explicitTab && !fallbackTab && result.counts[tab] === 0 && RESERVATION_TABS.some((t) => result.counts[t] > 0)))
    return <PageSkeleton />;
  if (isError || !result) return <LoadFailed error={error} onRetry={refetch} />;

  const { rows, page, counts } = result;
  return (
    <>
      <PageMeta title="Reservations" subtitle="Agents book on your own site, then register it here for miles" />
      <ReservationList
        key={`${tab}-${page.page}`}
        reservations={rows}
        tab={tab}
        counts={counts}
        pager={<ServerPager info={page} noun="reservations" />}
      />
    </>
  );
}
