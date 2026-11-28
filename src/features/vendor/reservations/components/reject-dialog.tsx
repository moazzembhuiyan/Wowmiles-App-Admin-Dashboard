"use client";

import { useState } from "react";
import { Button, Callout, Field, Input, Modal, ModalActions, ModalTitle, SelectField, Textarea, type FileMeta } from "@/components/ui";
import { EvidenceField } from "@/features/vendor/commissions/components/evidence-field";
import { usePending } from "@/lib/use-pending";
import { DialogIcon, DialogStack, DialogText } from "@/components/ui/dialog-parts";
import { eur, type Reservation } from "../data/reservations";

const VALUE_MISMATCH = "value_mismatch";
const REASONS = [
  { value: VALUE_MISMATCH, label: "Booking value does not match" },
  { value: "not_found", label: "No booking found for this reference" },
  { value: "not_paid", label: "Payment not received" },
  { value: "cancelled", label: "Booking already cancelled" },
  { value: "other", label: "Other" },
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
  const [correctAmount, setCorrectAmount] = useState("");
  const [evidence, setEvidence] = useState<FileMeta | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { pending, run } = usePending();

  const reasonError = submitted && !reason ? "Choose a reason." : undefined;
  const detailsError = submitted && !details.trim() ? "Explain what you found so the agent can fix it." : undefined;

  const amount = Number(correctAmount.replace(/[€,\s]/g, ""));
  const amountError =
    submitted && reason === VALUE_MISMATCH && (!correctAmount.trim() || !(amount > 0))
      ? "Enter the value you have on record."
      : undefined;

  const submit = () => {
    setSubmitted(true);
    if (reason && details.trim() && !(reason === VALUE_MISMATCH && !(amount > 0))) {
      const label = REASONS.find((r) => r.value === reason)?.label ?? reason;
      run(() => onReject(label));
    }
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
        {reason === VALUE_MISMATCH && (
          <Field label="Value you have" hint={`The agent registered ${eur(r.value)}.`} error={amountError}>
            <Input
              inputMode="decimal"
              value={correctAmount}
              invalid={!!amountError}
              onChange={(e) => setCorrectAmount(e.target.value)}
              placeholder="€0"
            />
          </Field>
        )}
        <Field label="What you found" hint="The agent sees this, so be specific." error={detailsError}>
          <Textarea
            value={details}
            invalid={!!detailsError}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Our record shows…"
            maxLength={500}
          />
        </Field>
        <EvidenceField value={evidence} onChange={setEvidence} />
        <Callout tone="warning" title="The agent can appeal">
          If they disagree, Beverly reviews both sides and decides. You will see the appeal in Support.
        </Callout>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="danger" pending={pending} onClick={submit}>
          Reject reservation
        </Button>
      </ModalActions>
    </Modal>
  );
}
