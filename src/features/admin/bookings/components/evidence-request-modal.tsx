"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { DialogStack, DialogText } from "@/components/ui/dialog-parts";
import type { Appeal } from "@/features/admin/bookings/types";

/** Asks the agent for more proof. The decision clock pauses until they answer. */
export function EvidenceRequestModal({
  appeal: a,
  onCancel,
  onSend,
}: {
  appeal: Appeal;
  onCancel: () => void;
  onSend: (question: string) => Promise<void>;
}) {
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ message?: string }>({});
  const [pending, setPending] = useState(false);

  const submit = async () => {
    const next = { message: message.trim() ? undefined : "Say what proof you need." };
    setErrors(next);
    if (next.message) return;
    setPending(true);
    await onSend(message.trim());
    setPending(false);
  };

  return (
    <Modal onClose={onCancel}>
      <DialogStack>
        <ModalTitle>Ask for more evidence</ModalTitle>
        <DialogText>
          {a.agent} gets this request. The decision clock pauses until they reply.
        </DialogText>
        <Field label="What do you need?" error={errors.message}>
          <Textarea rows={3} value={message} invalid={!!errors.message} onChange={(e) => setMessage(e.target.value)} />
        </Field>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={submit}>
          Send request
        </Button>
      </ModalActions>
    </Modal>
  );
}
