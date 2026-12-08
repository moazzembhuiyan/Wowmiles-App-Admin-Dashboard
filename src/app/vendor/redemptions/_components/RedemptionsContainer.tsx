"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { PageBody, ServerPager } from "@/components/ui";
import type { PageParams } from "@/lib/paging";
import { useGetSupplierRedemptionsQuery } from "@/redux/api/vendor/redemptionsApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { toRedemptionPage } from "./mappers";
import { RedemptionList } from "./redemption-list";

export function RedemptionsContainer({ paging }: { paging: PageParams }) {
  const { data, isLoading, isError, error, refetch } = useGetSupplierRedemptionsQuery(paging);

  if (isLoading) return <PageSkeleton />;
  if (isError || !data) return <LoadFailed error={error} onRetry={refetch} />;

  const { rows, summary, page } = toRedemptionPage(data, paging);
  return (
    <>
      <PageMeta title="Redemptions" subtitle="Rewards agents bought with miles you funded" />
      <PageBody>
        <RedemptionList key={page.page} redemptions={rows} summary={summary} />
        <ServerPager info={page} noun="redemptions" />
      </PageBody>
    </>
  );
}
