"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import {
  useGetAgenciesReportQuery,
  useGetEngagementReportQuery,
  useGetLoyaltyReportQuery,
  useGetVendorsReportQuery,
} from "@/redux/api/reportsApi";
import { toReports } from "./mappers";
import { ReportsView } from "./reports-view";

export default function ReportsContainer() {
  const agencies = useGetAgenciesReportQuery();
  const vendors = useGetVendorsReportQuery();
  const loyalty = useGetLoyaltyReportQuery();
  const engagement = useGetEngagementReportQuery();
  const all = [agencies, vendors, loyalty, engagement];

  const a = agencies.data?.data;
  const v = vendors.data?.data;
  const l = loyalty.data?.data;
  const e = engagement.data?.data;
  const reports = useMemo(() => (a && v && l && e ? toReports(a, v, l, e) : null), [a, v, l, e]);

  const failed = all.find((q) => q.isError);
  if (failed)
    return (
      <>
        <PageMeta title="Reports" />
        <ErrorState error={failed.error} onRetry={() => all.forEach((q) => q.isError && q.refetch())} />
      </>
    );
  if (!reports)
    return (
      <>
        <PageMeta title="Reports" />
        <PageSkeleton />
      </>
    );
  return <ReportsView {...reports} />;
}
