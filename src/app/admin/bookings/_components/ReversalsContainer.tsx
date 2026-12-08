"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody, ServerPager } from "@/components/ui";
import { pageInfo, type PageParams } from "@/lib/paging";
import { useGetReversalsQuery } from "@/redux/api/bookingsApi";
import { reversalCounts, toReversal } from "./mappers";
import { ReversalList } from "./reversal-list";
import { toReversalTab } from "./types";

export default function ReversalsContainer({ paging, tab: requested }: { paging: PageParams; tab?: string }) {
  const tab = toReversalTab(requested);
  const { data, error, refetch } = useGetReversalsQuery({ ...paging, status: tab });
  const meta = <PageMeta title="Reversals" subtitle="Cancelled bookings where miles go back to the supplier" />;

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

  return (
    <>
      {meta}
      <ReversalList tab={tab} reversals={data.data.map(toReversal)} counts={reversalCounts(data.meta)} />
      <PageBody className="pt-0">
        <ServerPager info={pageInfo(data.meta, paging, data.data.length)} noun="reversals" />
      </PageBody>
    </>
  );
}
