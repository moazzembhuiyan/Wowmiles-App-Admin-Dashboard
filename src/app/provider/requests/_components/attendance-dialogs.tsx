"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { useSubmit } from "@/app/provider/_components/use-submit";
import { useRequestActions } from "./actions";
import { firstName, formatEuro, type ProviderRequest } from "./data/requests";

/** Attendance closes the booking and starts settlement, so it asks for a confirmation first. */
export function AttendedDialog({ request, onClose, onDone }: { request: ProviderRequest; onClose: () => void; onDone: (message: string) => void }) {
  const { pending, error, submit } = useSubmit();
  const { markAttended } = useRequestActions();
  const confirm = async () => {
    if (await submit(() => markAttended(request.id))) onDone(`${request.publicId} marked as attended. It moves to your next settlement.`);
  };
  return (
    <Modal onClose={onClose} width={480} closeButton>
      <ModalTitle>Mark {request.publicId} as attended?</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        The guests came and {request.rate ? formatEuro(request.rate) : "your settlement amount"} is added to your next
        settlement. This cannot be undone.
      </p>
      {error && <p className="mt-3 text-[14px] text-error">{error}</p>}
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={confirm}>
          Mark attended
        </Button>
      </ModalActions>
    </Modal>
  );
}

const MIN_LENGTH = 10;

/** Tells Beverly the guests did not arrive; the miles stay held until the dispute is resolved. */
export function DisputeDialog({ request, onClose, onDone }: { request: ProviderRequest; onClose: () => void; onDone: (message: string) => void }) {
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { pending, error: failure, submit: send } = useSubmit();
  const { openDispute } = useRequestActions();
  const error = note.trim().length < MIN_LENGTH ? "Say what happened (at least 10 characters)." : undefined;

  const submit = async () => {
    setSubmitted(true);
    if (!error && (await send(() => openDispute(request.id, note.trim())))) {
      onDone(`Dispute opened for ${request.publicId}. Beverly will review it.`);
    }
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
      {failure && <p className="mt-3 text-[14px] text-error">{failure}</p>}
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
