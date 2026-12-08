"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { pageInfo, type PageParams } from "@/lib/paging";
import {
  useGetAdjustmentsQuery,
  useGetFlaggedWalletsQuery,
  useGetLoyaltyAgentsQuery,
  useGetNegativeBalanceCountQuery,
  useGetOpenShortfallsQuery,
} from "@/redux/api/loyaltyApi";
import { LoyaltyHub, type LoyaltyView } from "./loyalty-hub";
import { groupShortfalls, toAdjustment, toAgent, toFlagged } from "./mappers";

/** Balances, Negative, Adjustments and Flagged: one hub, each tab its own route. */
export default function LoyaltyContainer({ view, paging, tier }: { view: LoyaltyView; paging: PageParams; tier?: string }) {
  const balancesView = view === "balances" || view === "negative";
  const agents = useGetLoyaltyAgentsQuery({ ...paging, negative: view === "negative", tier }, { skip: !balancesView });
  const adjustments = useGetAdjustmentsQuery(paging, { skip: view !== "adjustments" });
  const flagged = useGetFlaggedWalletsQuery(paging, { skip: view !== "flagged" });
  const negative = useGetNegativeBalanceCountQuery(undefined, { skip: view === "flagged" });
  const needsShortfalls = !!flagged.data?.data.some((w) => w.flags.includes("shortfall"));
  const shortfalls = useGetOpenShortfallsQuery(undefined, { skip: !needsShortfalls });

  const current = balancesView ? agents : view === "adjustments" ? adjustments : flagged;
  const error = current.error ?? negative.error ?? shortfalls.error;
  const loading = !current.data || (view !== "flagged" && negative.data === undefined) || (needsShortfalls && !shortfalls.data);

  if (error)
    return (
      <>
        <PageMeta title="Loyalty" />
        <ErrorState
          error={error}
          onRetry={() => {
            current.refetch();
            if (view !== "flagged") negative.refetch();
            if (needsShortfalls) shortfalls.refetch();
          }}
        />
      </>
    );
  if (loading)
    return (
      <>
        <PageMeta title="Loyalty" />
        <PageSkeleton />
      </>
    );

  if (view === "adjustments" && adjustments.data) {
    const { data, meta } = adjustments.data;
    return (
      <LoyaltyHub
        view="adjustments"
        adjustments={data.map(toAdjustment)}
        page={pageInfo(meta, paging, data.length)}
        negativeCount={negative.data}
      />
    );
  }
  if (view === "flagged" && flagged.data) {
    const { data, meta } = flagged.data;
    const open = groupShortfalls(shortfalls.data?.data);
    return <LoyaltyHub view="flagged" flagged={data.map((w) => toFlagged(w, open))} page={pageInfo(meta, paging, data.length)} />;
  }
  if (!agents.data) return <PageSkeleton />;
  const { data, meta } = agents.data;
  return (
    <LoyaltyHub
      view={view}
      agents={data.map(toAgent)}
      page={pageInfo(meta, paging, data.length)}
      negativeCount={negative.data}
      tier={tier}
    />
  );
}
