"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { useGetAdminOverviewQuery } from "@/redux/api/dashboardApi";
import { InvoicesView } from "./invoices-view";

export default function InvoicesContainer() {
  // Programme-wide miles liability for the finance summary.
  const { data, isLoading, isError, error, refetch } = useGetAdminOverviewQuery();

  return (
    <>
      <PageMeta title="Finance" subtitle="Rates, subscriptions and what suppliers owe" />
      {isLoading ? (
        <PageSkeleton />
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <PageBody>
          <InvoicesView
            outstandingMiles={data.data.miles.outstanding}
            outstandingEurMinor={data.data.miles.outstandingEurMinor}
          />
        </PageBody>
      )}
    </>
  );
}
