"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useGetAdminOverviewQuery } from "@/redux/api/dashboardApi";
import { DashboardOverview } from "./dashboard-overview";
import { toDashboard } from "./mappers";

const today = () =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());

export default function DashboardContainer() {
  const { data, isLoading, isError, error, refetch } = useGetAdminOverviewQuery(undefined, { refetchOnFocus: true });
  const dashboard = useMemo(() => (data ? toDashboard(data.data) : null), [data]);

  return (
    <>
      <PageMeta title="Overview" subtitle={today()} />
      {isLoading ? <PageSkeleton /> : isError || !dashboard ? <ErrorState error={error} onRetry={refetch} /> : <DashboardOverview {...dashboard} />}
    </>
  );
}
