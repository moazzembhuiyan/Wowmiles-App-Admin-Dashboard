import type { Metadata } from "next";
import { PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listAppeals, listReversals } from "@/features/admin/bookings/api";
import { AppealList } from "@/features/admin/bookings/components/appeal-list";
import { PageMeta } from "@/components/layout/page-meta";

export const metadata: Metadata = { title: "Appeals" };

export default async function AppealsPage({ searchParams }: { searchParams: SearchParams }) {
  const paging = await readPaging(searchParams);
  const [{ appeals, page }, reversals] = await Promise.all([listAppeals(paging), listReversals({ page: 1, limit: 1 })]);
  return (
    <>
      <PageMeta title="Appeals" subtitle="Agents disputing a supplier’s rejection" />
      <AppealList appeals={appeals} total={page.total} reversalsToProcess={reversals.counts["To process"]} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="appeals" />
      </PageBody>
    </>
  );
}
