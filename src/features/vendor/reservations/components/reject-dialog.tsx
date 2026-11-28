"use client";

import { useState } from "react";
import { Button, Callout, Field, Modal, ModalActions, ModalTitle, SelectField, Textarea } from "@/components/ui";
import { DialogIcon, DialogStack, DialogText } from "@/components/ui/dialog-parts";
import type { Reservation } from "../data/reservations";

const REASONS = [
  "Booking value does not match",
  "No booking found for this reference",
  "Payment not received",
  "Booking already cancelled",
  "Other",
];
const PLACEHOLDER = "Select a reason";

type RejectDialogProps = {
  reservation: Reservation;
  onCancel: () => void;
  onReject: (reason: string) => void;
};

/** Rejecting needs a reason and an explanation, because the agent sees both. */
export function RejectDialog({ reservation: r, onCancel, onReject }: RejectDialogProps) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const reasonError = submitted && !reason ? "Choose a reason." : undefined;
  const detailsError = submitted && !details.trim() ? "Explain what you found so the agent can fix it." : undefined;

  const submit = () => {
    setSubmitted(true);
    if (reason && details.trim()) onReject(reason);
  };

  return (
    <Modal onClose={onCancel} width={520}>
      <DialogStack>
        <DialogIcon tone="error" />
        <ModalTitle>Reject {r.id}?</ModalTitle>
        <DialogText>
          {r.agent} receives no miles and you earn no commission. The agent sees your reason and can appeal to Beverly.
        </DialogText>
        <SelectField
          label="Reason"
          value={reason}
          error={reasonError}
          onChange={(e) => setReason(e.target.value)}
          options={[{ value: "", label: PLACEHOLDER }, ...REASONS]}
        />
        <Field label="What you found" hint="The agent sees this, so be specific." error={detailsError}>
          <Textarea
            value={details}
            invalid={!!detailsError}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Our record shows…"
            maxLength={500}
          />
        </Field>
        <Callout tone="warning" title="The agent can appeal">
          If they disagree, Beverly reviews both sides and decides. You will see the appeal in Support.
        </Callout>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="danger" onClick={submit}>
          Reject reservation
        </Button>
      </ModalActions>
    </Modal>
  );
}
