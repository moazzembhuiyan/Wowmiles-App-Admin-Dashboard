"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { useGetProviderSettlementsQuery } from "@/redux/api/provider/settlementsApi";
import { toSettlements } from "./mappers";
import { SettlementsView } from "./settlements-view";

export default function SettlementsContainer() {
  const { data, isError, error, refetch } = useGetProviderSettlementsQuery();
  const settlements = useMemo(() => (data ? toSettlements(data.data) : null), [data]);

  return (
    <>
      <PageMeta title="Settlements" subtitle="What Beverly owes you for fulfilled experiences" />
      {settlements ? (
        <PageBody>
          <SettlementsView runs={settlements.runs} stats={settlements.stats} />
        </PageBody>
      ) : isError ? (
        <PageBody>
          <ErrorState error={error} onRetry={refetch} />
        </PageBody>
      ) : (
        <PageSkeleton />
      )}
    </>
  );
}
