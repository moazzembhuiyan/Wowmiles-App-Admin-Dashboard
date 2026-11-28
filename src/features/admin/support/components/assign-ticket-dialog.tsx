"use client";

import { useState } from "react";
import { Button, Callout, Modal, ModalActions, ModalTitle, SelectField } from "@/components/ui";
import {
  OWNERS,
  PRIORITIES,
  STATUSES,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
} from "@/features/admin/support/data/support";

type AssignTicketDialogProps = {
  /** The ticket being assigned; `null` keeps the dialog closed. */
  ticket: Ticket | null;
  onClose: () => void;
  onAssign: (owner: string, status: TicketStatus) => void;
};

function AssignForm({ ticket, onClose, onAssign }: Omit<AssignTicketDialogProps, "ticket"> & { ticket: Ticket }) {
  const [owner, setOwner] = useState(OWNERS.find((o) => o.startsWith(ticket.owner)) ?? OWNERS[1]);
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <ModalTitle>Assign this ticket</ModalTitle>
        <p className="text-[14px] leading-5 text-ink-tertiary">
          {ticket.id} · {ticket.subject}
        </p>
      </div>
      <SelectField label="Owner" size="lg" value={owner} options={OWNERS} onChange={(e) => setOwner(e.target.value)} />
      <SelectField
        label="Status"
        size="lg"
        value={status}
        options={STATUSES}
        onChange={(e) => setStatus(e.target.value as TicketStatus)}
      />
      <SelectField
        label="Priority"
        size="lg"
        value={priority}
        options={PRIORITIES}
        onChange={(e) => setPriority(e.target.value as TicketPriority)}
      />
      <Callout title="Finance tickets need Finance">
        An invoice or settlement question can only be resolved by someone with Finance access. Operations cannot see those figures.
      </Callout>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" onClick={() => onAssign(owner, status)}>
          Assign
        </Button>
      </ModalActions>
    </div>
  );
}

export function AssignTicketDialog({ ticket, onClose, onAssign }: AssignTicketDialogProps) {
  return (
    <Modal open={!!ticket} onClose={onClose} width={440}>
      {ticket && <AssignForm key={ticket.id} ticket={ticket} onClose={onClose} onAssign={onAssign} />}
    </Modal>
  );
}
