"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { useSubmit } from "@/app/provider/_components/use-submit";
import { useRequestActions } from "./actions";
import { firstName, type ProviderRequest } from "./data/requests";

const MIN_LENGTH = 10;

/** Asks the agent to adjust the booking (date, group size, ...) without releasing their miles. */
export function ChangeRequestDialog({
  request,
  onClose,
  onDone,
}: {
  request: ProviderRequest;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const { pending, error: failure, submit: send } = useSubmit();
  const { requestChange } = useRequestActions();
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const error = message.trim().length < MIN_LENGTH ? "Tell them what needs to change (at least 10 characters)." : undefined;

  const submit = async () => {
    setSubmitted(true);
    if (!error && (await send(() => requestChange(request.id, message.trim())))) {
      onDone(`Change request sent to ${firstName(request)}.`);
    }
  };

  return (
    <Modal onClose={onClose} width={520} closeButton>
      <ModalTitle>Ask {firstName(request)} for a change</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        Their {request.miles.toLocaleString("en")} miles stay on hold while they reply.
      </p>
      <div className="mt-5">
        <Field label="What needs to change?" error={submitted ? error : undefined}>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="We are closed on 14 Nov. Could the guests come on the 16th instead?"
            invalid={submitted && !!error}
          />
        </Field>
      </div>
      {failure && <p className="mt-3 text-[14px] text-error">{failure}</p>}
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={submit}>
          Send request
        </Button>
      </ModalActions>
    </Modal>
  );
}
