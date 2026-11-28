import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { DisputeDetail } from "@/features/admin/support/components/dispute-detail";
import { TicketDetail } from "@/features/admin/support/components/ticket-detail";
import { getTicket } from "@/features/admin/support/data/support";

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = getTicket(id);
  if (!ticket) notFound();

  if (ticket.kind === "dispute") {
    return (
      <>
        <PageMeta title={ticket.subject} subtitle={`${ticket.id} · ${ticket.from} · dispute over 1,200 miles`} />
        <DisputeDetail ticketId={ticket.id} />
      </>
    );
  }
  return (
    <>
      <PageMeta title={ticket.subject} subtitle={`${ticket.id} · ${ticket.from} · raised ${ticket.raised}`} />
      <TicketDetail ticket={ticket} />
    </>
  );
}
