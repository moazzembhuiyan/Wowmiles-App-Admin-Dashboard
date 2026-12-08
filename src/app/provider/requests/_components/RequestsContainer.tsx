"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody, ServerPager } from "@/components/ui";
import { pageInfo, type PageParams } from "@/lib/paging";
import { useGetProviderRedemptionsQuery } from "@/redux/api/provider/requestsApi";
import { useGetProviderSettlementsQuery } from "@/redux/api/provider/settlementsApi";
import { mergeRequests } from "./mappers";
import { RequestList } from "./request-list";

export default function RequestsContainer({ paging }: { paging: PageParams }) {
  const all = useGetProviderRedemptionsQuery(paging);
  const disputed = useGetProviderRedemptionsQuery({ tab: "disputed", limit: 100 });
  const settlements = useGetProviderSettlementsQuery();

  const rows = useMemo(
    () => (all.data && disputed.data ? mergeRequests(all.data.data, disputed.data.data, paging.page) : []),
    [all.data, disputed.data, paging.page],
  );

  const meta = <PageMeta title="Requests" subtitle="Agents have redeemed miles with you. These need your answer." />;
  const failed = [all, disputed, settlements].find((q) => q.isError);

  if (failed)
    return (
      <>
        {meta}
        <PageBody>
          <ErrorState
            error={failed.error}
            onRetry={() => {
              all.refetch();
              disputed.refetch();
              settlements.refetch();
            }}
          />
        </PageBody>
      </>
    );
  if (!all.data || !disputed.data || !settlements.data)
    return (
      <>
        {meta}
        <PageSkeleton />
      </>
    );

  const next = settlements.data.data.next;
  const page = pageInfo(all.data.meta, paging, all.data.data.length);

  return (
    <>
      {meta}
      <RequestList key={page.page} rows={rows} nextDue={next ? next.estimatedDueMinor / 100 : null} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="requests" />
      </PageBody>
    </>
  );
}
