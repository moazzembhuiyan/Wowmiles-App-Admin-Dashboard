"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody, ServerPager } from "@/components/ui";
import { pageInfo, type PageParams } from "@/lib/paging";
import { useGetAppealsQuery } from "@/redux/api/bookingsApi";
import { useGetAdminCountsQuery } from "@/redux/api/dashboardApi";
import { AppealList } from "./appeal-list";
import { reversalsToProcess, toAppeal } from "./mappers";

export default function AppealsContainer({ paging }: { paging: PageParams }) {
  const { data, error, refetch } = useGetAppealsQuery(paging);
  const counts = useGetAdminCountsQuery();
  const meta = <PageMeta title="Appeals" subtitle="Agents disputing a supplier’s rejection" />;

  if (error)
    return (
      <>
        {meta}
        <ErrorState error={error} onRetry={refetch} />
      </>
    );
  if (!data)
    return (
      <>
        {meta}
        <PageSkeleton />
      </>
    );

  const page = pageInfo(data.meta, paging, data.data.length);
  return (
    <>
      {meta}
      <AppealList appeals={data.data.map(toAppeal)} total={page.total} reversalsToProcess={reversalsToProcess(counts.data?.data)} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="appeals" />
      </PageBody>
    </>
  );
}
