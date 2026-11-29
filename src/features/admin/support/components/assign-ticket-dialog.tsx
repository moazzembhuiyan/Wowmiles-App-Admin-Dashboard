"use client";

import { useState } from "react";
import { Button, Modal, ModalActions, ModalTitle, SelectField } from "@/components/ui";
import { PRIORITIES, STATUSES, type Owner, type Ticket, type TicketPriority, type TicketStatus } from "@/features/admin/support/types";

type AssignTicketDialogProps = {
  /** The ticket being assigned; `null` keeps the dialog closed. */
  ticket: Ticket | null;
  onClose: () => void;
  owners: Owner[];
  onAssign: (change: { assigneeId?: string; status?: TicketStatus; priority?: TicketPriority }) => void | Promise<void>;
};

function AssignForm({ ticket, owners, onClose, onAssign }: Omit<AssignTicketDialogProps, "ticket"> & { ticket: Ticket }) {
  const [owner, setOwner] = useState(ticket.assigneeId ?? "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <ModalTitle>Assign this ticket</ModalTitle>
        <p className="text-[14px] leading-5 text-ink-tertiary">
          {ticket.ref} · {ticket.subject}
        </p>
      </div>
      <SelectField
        label="Owner"
        size="lg"
        value={owner}
        options={[...(ticket.assigneeId ? [] : [{ value: "", label: "Unassigned" }]), ...owners.map((o) => ({ value: o.id, label: o.email ? `${o.name} (${o.email})` : o.name }))]}
        onChange={(e) => setOwner(e.target.value)}
      />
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
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button
          size="lg"
          variant="primary"
          pending={saving}
          onClick={async () => {
            setSaving(true);
            await onAssign({
              assigneeId: owner && owner !== ticket.assigneeId ? owner : undefined,
              status: status !== ticket.status ? status : undefined,
              priority: priority !== ticket.priority ? priority : undefined,
            });
            setSaving(false);
          }}
        >
          Assign
        </Button>
      </ModalActions>
    </div>
  );
}

export function AssignTicketDialog({ ticket, owners, onClose, onAssign }: AssignTicketDialogProps) {
  return (
    <Modal open={!!ticket} onClose={onClose} width={440}>
      {ticket && <AssignForm key={ticket.id} ticket={ticket} owners={owners} onClose={onClose} onAssign={onAssign} />}
    </Modal>
  );
}
