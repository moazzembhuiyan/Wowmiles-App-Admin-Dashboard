"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import {
  DialogIcon,
  DialogNotice,
  DialogStack,
  DialogSummary,
} from "@/components/ui/dialog-parts";
import { commissionFor, eur, eurCents, milesFor, vendorRef, type Reservation } from "../data/reservations";

type ConfirmDialogProps = {
  reservation: Reservation;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Final check before miles are released to the agent. */
export function ConfirmDialog({ reservation: r, onCancel, onConfirm }: ConfirmDialogProps) {
  const [note, setNote] = useState("");
  const miles = milesFor(r.value);

  return (
    <Modal onClose={onCancel} width={520}>
      <DialogStack>
        <DialogIcon tone="success" />
        <ModalTitle>Confirm {r.id}?</ModalTitle>
        <DialogSummary
          rows={[
            { label: "Agency", value: `${r.agency} · ${r.id}` },
            { label: "Your reference", value: `${vendorRef(r)} · ${r.service}` },
            { label: "Booking value", value: `${eur(r.value)} · paid in full` },
            { label: `${r.agent} receives`, value: `${miles} miles`, emphasis: true },
            { label: "Added to your November statement", value: `+${eurCents(commissionFor(r.value))}` },
          ]}
        />
        <Field label="Note for your records (optional)" hint="Only you and Beverly can see this.">
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note…" maxLength={300} />
        </Field>
        <DialogNotice>
          This cannot be undone here. Once confirmed, the only way back is a cancellation, and any unspent miles would
          then be reversed to you. The agency is notified by email and in the app.
        </DialogNotice>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Back
        </Button>
        <Button size="lg" variant="primary" onClick={onConfirm}>
          Confirm and release {miles} miles
        </Button>
      </ModalActions>
    </Modal>
  );
}
