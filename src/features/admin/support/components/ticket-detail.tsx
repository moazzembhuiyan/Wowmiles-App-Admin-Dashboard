"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button, Callout, Card, CardHeader, DetailRow, FormActionBar, LinkButton } from "@/components/ui";
import { conversation, type Message, type Ticket } from "@/features/admin/support/data/support";
import { AssignTicketDialog } from "./assign-ticket-dialog";
import { DetailLayout } from "./detail-layout";
import { TicketThread } from "./ticket-thread";

const STAFF_AUTHOR = "Amira Nasser · WowMiles";

export function TicketDetail({ ticket: initial }: { ticket: Ticket }) {
  const [ticket, setTicket] = useState(initial);
  const [messages, setMessages] = useState<Message[]>(conversation);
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
                <DetailRow inset label="About" sub="Approved 2 Nov" value={ticket.about} />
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
          onSend={(text) => setMessages((m) => [...m, { who: STAFF_AUTHOR, when: "Just now", staff: true, text }])}
        />
      </DetailLayout>

      <FormActionBar>
        {resolved && (
          <span className="mr-auto flex items-center gap-2 text-[14px] font-medium text-success-ink">
            <CheckCircle2 size={16} /> Ticket resolved
          </span>
        )}
        <Button onClick={() => setAssigning(true)}>Assign</Button>
        <LinkButton href="/bookings" variant="secondary">
          Open the booking
        </LinkButton>
        <Button variant="primary" disabled={resolved} onClick={() => setTicket({ ...ticket, status: "Resolved" })}>
          Resolve
        </Button>
      </FormActionBar>

      <AssignTicketDialog
        ticket={assigning ? ticket : null}
        onClose={() => setAssigning(false)}
        onAssign={(owner, status) => {
          setTicket({ ...ticket, owner, status });
          setAssigning(false);
        }}
      />
    </>
  );
}
