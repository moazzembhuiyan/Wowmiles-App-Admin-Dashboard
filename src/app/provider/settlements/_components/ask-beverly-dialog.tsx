"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import type { ActionResult } from "@/app/provider/_components/action";
import { useSubmit } from "@/app/provider/_components/use-submit";

const MIN_LENGTH = 10;

type Props = { onClose: () => void; onSend: (message: string) => Promise<ActionResult> };

/** Free-text question to Beverly about the agreement; validated before sending. */
export function AskBeverlyDialog({ onClose, onSend }: Props) {
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState(false);
  const { pending, error: failure, submit: send } = useSubmit();
  const error = message.trim().length < MIN_LENGTH ? "Tell Beverly a little more (at least 10 characters)" : "";

  const submit = async () => {
    setTouched(true);
    if (!error) await send(() => onSend(message.trim()));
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
      {failure && <p className="mt-3 text-[14px] text-error">{failure}</p>}
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={submit}>
          Send question
        </Button>
      </ModalActions>
    </Modal>
  );
}
