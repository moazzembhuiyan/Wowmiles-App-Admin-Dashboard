import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, ServerPager } from "@/components/ui";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { toRedemptionTab } from "@/features/admin/rewards/types";
import { listRedemptions } from "@/features/admin/rewards/api";
import { RedemptionList } from "@/features/admin/rewards/components/redemption-list";

export const metadata: Metadata = { title: "Redemptions" };

export default async function RedemptionsPage({ searchParams }: { searchParams: SearchParams }) {
  const tab = toRedemptionTab(await readParam(searchParams, "tab"));
  const { redemptions, page } = await listRedemptions(await readPaging(searchParams), tab);
  return (
    <>
      <PageMeta
        title="Rewards"
        subtitle="What agents have claimed, and whether it has been delivered"
      />
      <PageBody>
        <RedemptionList key={`${tab}-${page.page}`} tab={tab} redemptions={redemptions} />
        <ServerPager info={page} noun={tab === "disputed" ? "open disputes" : "redemptions"} />
      </PageBody>
    </>
  );
}
