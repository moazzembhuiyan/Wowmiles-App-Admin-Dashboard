import type { Metadata } from "next";
import { PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { countReversalsToProcess, listAppeals } from "@/features/admin/bookings/api";
import { AppealList } from "@/features/admin/bookings/components/appeal-list";
import { PageMeta } from "@/components/layout/page-meta";

export const metadata: Metadata = { title: "Appeals" };

export default async function AppealsPage({ searchParams }: { searchParams: SearchParams }) {
  const paging = await readPaging(searchParams);
  const [{ appeals, page }, reversals] = await Promise.all([listAppeals(paging), countReversalsToProcess()]);
  return (
    <>
      <PageMeta title="Appeals" subtitle="Agents disputing a supplier’s rejection" />
      <AppealList appeals={appeals} total={page.total} reversalsToProcess={reversals} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="appeals" />
      </PageBody>
    </>
  );
}
