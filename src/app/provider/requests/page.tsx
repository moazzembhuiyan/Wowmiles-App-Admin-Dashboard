import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listRequests, nextSettlementDue } from "@/features/provider/requests/api";
import { RequestList } from "@/features/provider/requests/components/request-list";

export const metadata: Metadata = { title: "Requests" };

export default async function ProviderRequestsPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ rows, page }, nextDue] = await Promise.all([listRequests(await readPaging(searchParams)), nextSettlementDue()]);
  return (
    <>
      <PageMeta title="Requests" subtitle="Agents have redeemed miles with you. These need your answer." />
      <RequestList key={page.page} rows={rows} nextDue={nextDue} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="requests" />
      </PageBody>
    </>
  );
}
