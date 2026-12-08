"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { PageBody, ServerPager } from "@/components/ui";
import type { PageParams } from "@/lib/paging";
import { useGetSupplierNetworkQuery } from "@/redux/api/vendor/networkApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { toAgencyPage } from "./mappers";
import { NetworkList } from "./network-list";

export function NetworkContainer({ paging }: { paging: PageParams }) {
  const { data, isLoading, isError, error, refetch } = useGetSupplierNetworkQuery(paging);

  if (isLoading) return <PageSkeleton />;
  if (isError || !data) return <LoadFailed error={error} onRetry={refetch} />;

  const { rows, page } = toAgencyPage(data, paging);
  return (
    <>
      <PageMeta title="Network" subtitle="The agencies selling you, and the ones who never have" />
      <PageBody>
        <NetworkList key={page.page} agencies={rows} />
        <ServerPager info={page} noun="agencies" />
      </PageBody>
    </>
  );
}
