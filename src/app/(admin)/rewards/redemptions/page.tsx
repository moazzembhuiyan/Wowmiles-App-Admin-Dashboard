import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listRedemptions } from "@/features/admin/rewards/api";
import { RedemptionList } from "@/features/admin/rewards/components/redemption-list";

export const metadata: Metadata = { title: "Redemptions" };

export default async function RedemptionsPage({ searchParams }: { searchParams: SearchParams }) {
  const { redemptions, page } = await listRedemptions(await readPaging(searchParams));
  return (
    <>
      <PageMeta
        title="Rewards"
        subtitle="What agents have claimed, and whether it has been delivered"
      />
      <PageBody>
        <RedemptionList key={page.page} redemptions={redemptions} />
        <ServerPager info={page} noun="redemptions" />
      </PageBody>
    </>
  );
}
