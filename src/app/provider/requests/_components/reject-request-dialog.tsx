"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, SelectField, Textarea } from "@/components/ui";
import { useSubmit } from "@/app/provider/_components/use-submit";
import { useRequestActions } from "./actions";
import { firstName, type ProviderRequest } from "./data/requests";

const REASONS = [
  { value: "", label: "Select a reason" },
  { value: "date", label: "Not available on that date" },
  { value: "capacity", label: "Group size is over capacity" },
  { value: "closed", label: "Closed or fully booked" },
  { value: "other", label: "Something else" },
];

/** Rejecting is irreversible and refunds the held miles, so a reason is mandatory. */
export function RejectRequestDialog({
  request,
  onClose,
  onDone,
}: {
  request: ProviderRequest;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const { pending, error: failure, submit: send } = useSubmit();
  const { rejectRequest } = useRequestActions();
  const [key] = useState(() => crypto.randomUUID());
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const reasonError = reason ? undefined : "Choose a reason so the agency can see why.";
  const noteError = reason === "other" && note.trim().length < 10 ? "Add a few words of explanation." : undefined;

  const submit = async () => {
    setSubmitted(true);
    if (reasonError || noteError) return;
    const label = REASONS.find((r) => r.value === reason)?.label ?? reason;
    const text = note.trim() ? `${label}: ${note.trim()}` : label;
    if (await send(() => rejectRequest(request.id, text, key))) {
      onDone(`${request.publicId} rejected. ${request.miles.toLocaleString("en")} miles returned to ${firstName(request)}.`);
    }
  };

  return (
    <Modal onClose={onClose} width={520} closeButton>
      <ModalTitle>Reject {request.publicId}?</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        {firstName(request)} gets {request.miles.toLocaleString("en")} miles back immediately and {request.agency} sees
        your reason. This cannot be undone.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <SelectField
          label="Reason"
          options={REASONS}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          error={submitted ? reasonError : undefined}
        />
        <Field label="Note (optional)" error={submitted ? noteError : undefined}>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            invalid={submitted && !!noteError}
            className="min-h-[72px]"
          />
        </Field>
      </div>
      {failure && <p className="mt-3 text-[14px] text-error">{failure}</p>}
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Keep request
        </Button>
        <Button size="lg" variant="danger" pending={pending} onClick={submit}>
          Reject request
        </Button>
      </ModalActions>
    </Modal>
  );
}
