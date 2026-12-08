"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { useGetCategoryRatesQuery } from "@/redux/api/financeApi";
import { CommissionsView } from "./commissions-view";
import { toCommissions } from "./mappers";

export default function CommissionsContainer() {
  const { data, isLoading, isError, error, refetch } = useGetCategoryRatesQuery();
  const commissions = useMemo(() => (data ? toCommissions(data.data) : []), [data]);

  return (
    <>
      <PageMeta title="Finance" subtitle="Rates, subscriptions and what suppliers owe" />
      {isLoading ? (
        <PageSkeleton />
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <PageBody>
          <CommissionsView commissions={commissions} />
        </PageBody>
      )}
    </>
  );
}
