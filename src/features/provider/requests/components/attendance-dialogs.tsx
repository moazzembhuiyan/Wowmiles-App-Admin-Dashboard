"use client";

import { useState } from "react";
import { Button, ConfirmModal, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { usePending } from "@/lib/use-pending";
import { firstName, formatEuro, type ProviderRequest } from "../data/requests";

/** Attendance closes the booking and starts settlement, so it asks for a confirmation first. */
export function AttendedDialog({ request, onClose, onAttended }: { request: ProviderRequest; onClose: () => void; onAttended: () => void }) {
  return (
    <ConfirmModal
      open
      title={`Mark ${request.id} as attended?`}
      body={`The guests came. The voucher is issued and ${formatEuro(request.rate)} is added to your next settlement. This cannot be undone.`}
      confirmLabel="Mark attended"
      onConfirm={onAttended}
      onCancel={onClose}
    />
  );
}

const MIN_LENGTH = 10;

/** Tells Beverly the guests did not arrive; the miles stay held until the dispute is resolved. */
export function DisputeDialog({ request, onClose, onDispute }: { request: ProviderRequest; onClose: () => void; onDispute: () => void }) {
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { pending, run } = usePending();
  const error = note.trim().length < MIN_LENGTH ? "Say what happened (at least 10 characters)." : undefined;

  const submit = () => {
    setSubmitted(true);
    if (!error) run(onDispute);
  };

  return (
    <Modal onClose={onClose} width={520} closeButton>
      <ModalTitle>Guest did not arrive</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        Beverly reviews this with {firstName(request)} before anything is settled. The miles stay held until it is
        resolved.
      </p>
      <div className="mt-5">
        <Field label="What happened?" error={submitted ? error : undefined}>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="We waited at the meeting point until 18:30 and called twice."
            invalid={submitted && !!error}
          />
        </Field>
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="danger" pending={pending} onClick={submit}>
          Open dispute
        </Button>
      </ModalActions>
    </Modal>
  );
}
