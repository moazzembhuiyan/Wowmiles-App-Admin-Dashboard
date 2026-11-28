import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listRedemptions } from "@/features/vendor/redemptions/api";
import { RedemptionList } from "@/features/vendor/redemptions/components/redemption-list";

export const metadata: Metadata = { title: "Redemptions" };

export default async function RedemptionsPage({ searchParams }: { searchParams: SearchParams }) {
  const { rows, summary, page } = await listRedemptions(await readPaging(searchParams));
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
