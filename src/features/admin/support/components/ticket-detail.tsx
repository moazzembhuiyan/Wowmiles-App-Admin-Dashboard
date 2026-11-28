"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Button, Callout, Card, CardHeader, DetailRow, FormActionBar, LinkButton } from "@/components/ui";
import { replyToTicket, resolveTicket, updateTicket } from "@/features/admin/support/actions";
import type { Message, Owner, Ticket } from "@/features/admin/support/types";
import { AssignTicketDialog } from "./assign-ticket-dialog";
import { DetailLayout } from "./detail-layout";
import { TicketThread } from "./ticket-thread";

export function TicketDetail({ ticket, messages, owners }: { ticket: Ticket; messages: Message[]; owners: Owner[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [assigning, setAssigning] = useState(false);
  const resolved = ticket.status === "Resolved";

  return (
    <>
      <DetailLayout
        aside={
          <>
            <Card>
              <CardHeader title="Ticket" />
              <div className="pb-1.5">
                <DetailRow inset label="From" sub={ticket.org} value={ticket.from} />
                <DetailRow inset label="About" value={ticket.about} />
                <DetailRow inset label="Owner" value={ticket.owner.split(" · ")[0]} />
                <DetailRow inset label="Status" value={ticket.status} />
              </div>
            </Card>
            <Callout title="Check the ledger first">
              An approval that did not write a ledger entry is the usual cause. The agent ledger will show whether the credit exists.
            </Callout>
          </>
        }
      >
        <TicketThread
          messages={messages}
          onSend={async (text) => {
            const res = await replyToTicket(ticket.id, text);
            setError(res.ok ? "" : res.error);
            if (res.ok) router.refresh();
          }}
        />
      </DetailLayout>

      <FormActionBar>
        {error && <span className="mr-auto text-[14px] text-error-ink">{error}</span>}
        {resolved && (
          <span className="mr-auto flex items-center gap-2 text-[14px] font-medium text-success-ink">
            <CheckCircle2 size={16} /> Ticket resolved
          </span>
        )}
        <Button onClick={() => setAssigning(true)}>Assign</Button>
        <LinkButton href="/bookings" variant="secondary">
          Open the booking
        </LinkButton>
        <Button
          variant="primary"
          disabled={resolved}
          onClick={async () => {
            const res = await resolveTicket(ticket.id);
            setError(res.ok ? "" : res.error);
            if (res.ok) router.refresh();
          }}
        >
          Resolve
        </Button>
      </FormActionBar>

      <AssignTicketDialog
        ticket={assigning ? ticket : null}
        owners={owners}
        onClose={() => setAssigning(false)}
        onAssign={async (change) => {
          const res = await updateTicket(ticket.id, change);
          setError(res.ok ? "" : res.error);
          setAssigning(false);
          if (res.ok) router.refresh();
        }}
      />
    </>
  );
}
