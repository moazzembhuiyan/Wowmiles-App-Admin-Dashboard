import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, ServerPager } from "@/components/ui";
import { listOwners, listTickets } from "@/features/admin/support/api";
import { TicketList } from "@/features/admin/support/components/ticket-list";
import { readPaging, type SearchParams } from "@/lib/paging";

export const metadata: Metadata = { title: "Support" };

export default async function SupportPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ tickets, counts, page }, owners] = await Promise.all([listTickets(await readPaging(searchParams)), listOwners()]);
  return (
    <>
      <PageMeta title="Support" subtitle="Requests from agencies and suppliers" />
      <TicketList tickets={tickets} counts={counts} owners={owners} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="tickets" />
      </PageBody>
    </>
  );
}
