"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";

const MIN_LENGTH = 10;

type Props = { onClose: () => void; onSend: () => void };

/** Free-text question to Beverly about the agreement; validated before sending. */
export function AskBeverlyDialog({ onClose, onSend }: Props) {
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState(false);
  const error = message.trim().length < MIN_LENGTH ? "Tell Beverly a little more (at least 10 characters)" : "";

  const submit = () => {
    setTouched(true);
    if (!error) onSend();
  };

  return (
    <Modal onClose={onClose} width={520} closeButton>
      <ModalTitle>Ask Beverly a question</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        Rate and plan changes are issued by Beverly as a new contract version.
      </p>
      <div className="mt-4">
        <Field label="Your question" error={touched ? error : undefined}>
          <Textarea
            rows={4}
            autoFocus
            invalid={touched && !!error}
            placeholder="e.g. Can we review the commission rate for desert experiences?"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </Field>
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" onClick={submit}>
          Send question
        </Button>
      </ModalActions>
    </Modal>
  );
}
