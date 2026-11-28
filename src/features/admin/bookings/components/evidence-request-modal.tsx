"use client";

import { useState } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { DialogStack, DialogText } from "@/components/ui/dialog-parts";
import { usePending } from "@/lib/use-pending";
import type { Appeal } from "@/features/admin/bookings/data/booking";

/** Asks both sides for more proof and sets the date the answer is due. */
export function EvidenceRequestModal({
  appeal: a,
  onCancel,
  onSend,
}: {
  appeal: Appeal;
  onCancel: () => void;
  onSend: (dueDate: string) => void;
}) {
  const [message, setMessage] = useState("");
  const [due, setDue] = useState("");
  const [errors, setErrors] = useState<{ message?: string; due?: string }>({});
  const { pending, run } = usePending();

  const submit = () => {
    const next = {
      message: message.trim() ? undefined : "Say what proof you need.",
      due: due ? undefined : "Choose a due date.",
    };
    setErrors(next);
    if (!next.message && !next.due) run(() => onSend(due));
  };

  return (
    <Modal onClose={onCancel}>
      <DialogStack>
        <ModalTitle>Ask for more evidence</ModalTitle>
        <DialogText>
          {a.agent} and {a.supplier} both get this request. The appeal stays open until they reply.
        </DialogText>
        <Field label="What do you need?" error={errors.message}>
          <Textarea rows={3} value={message} invalid={!!errors.message} onChange={(e) => setMessage(e.target.value)} />
        </Field>
        <Field label="Reply due by" error={errors.due}>
          <Input type="date" value={due} invalid={!!errors.due} onChange={(e) => setDue(e.target.value)} />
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
