import { PageMeta } from "@/components/layout/page-meta";
import { getTicketDetail, listOwners } from "@/features/admin/support/api";
import { TicketDetail } from "@/features/admin/support/components/ticket-detail";

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ ticket, messages }, owners] = await Promise.all([getTicketDetail(id), listOwners()]);
  return (
    <>
      <PageMeta title={ticket.subject} subtitle={`${ticket.ref} · ${ticket.from} · raised ${ticket.raised}`} />
      <TicketDetail ticket={ticket} messages={messages} owners={owners} />
    </>
  );
}
