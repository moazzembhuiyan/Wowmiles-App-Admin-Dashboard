import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, ServerPager } from "@/components/ui";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { listReversals } from "@/features/admin/bookings/api";
import { toReversalTab } from "@/features/admin/bookings/types";
import { ReversalList } from "@/features/admin/bookings/components/reversal-list";

export const metadata: Metadata = { title: "Reversals" };

export default async function ReversalsPage({ searchParams }: { searchParams: SearchParams }) {
  const tab = toReversalTab(await readParam(searchParams, "tab"));
  const { reversals, counts, page } = await listReversals(await readPaging(searchParams), tab);
  return (
    <>
      <PageMeta title="Reversals" subtitle="Cancelled bookings where miles go back to the supplier" />
      <ReversalList tab={tab} reversals={reversals} counts={counts} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="reversals" />
      </PageBody>
    </>
  );
}
