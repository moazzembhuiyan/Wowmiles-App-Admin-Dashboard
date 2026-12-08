"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody, ServerPager } from "@/components/ui";
import { pageInfo, type PageParams } from "@/lib/paging";
import { useGetRedemptionsQuery } from "@/redux/api/rewardsApi";
import { toRedemption } from "./mappers";
import { RedemptionList } from "./redemption-list";
import type { RedemptionTab } from "./types";

export function RedemptionsContainer({ paging, tab }: { paging: PageParams; tab: RedemptionTab }) {
  const { currentData, isError, error, refetch } = useGetRedemptionsQuery({ ...paging, tab });
  const redemptions = useMemo(() => (currentData ? currentData.data.map(toRedemption) : []), [currentData]);

  return (
    <>
      <PageMeta title="Rewards" subtitle="What agents have claimed, and whether it has been delivered" />
      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !currentData ? (
        <PageSkeleton />
      ) : (
        <PageBody>
          <RedemptionList key={`${tab}-${paging.page}`} tab={tab} redemptions={redemptions} />
          <ServerPager
            info={pageInfo(currentData.meta, paging, currentData.data.length)}
            noun={tab === "disputed" ? "open disputes" : "redemptions"}
          />
        </PageBody>
      )}
    </>
  );
}
