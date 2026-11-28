"use client";

import { usePending } from "@/lib/use-pending";
import { useState, type FormEvent } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle, SelectField, Textarea } from "@/components/ui";
import { aboutOptions } from "../data/support";

export type NewRequest = { subject: string; about: string; message: string };

/** Compose a new support request. Mount only while open. */
export function NewRequestDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (request: NewRequest) => void }) {
  const [subject, setSubject] = useState("");
  const [about, setAbout] = useState(aboutOptions[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"subject" | "message", string>>>({});

  const { pending, run } = usePending();
  function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!subject.trim()) next.subject = "Give your request a short subject.";
    if (!message.trim()) next.message = "Tell Beverly what you need.";
    setErrors(next);
    if (Object.keys(next).length === 0) run(() => onSubmit({ subject: subject.trim(), about, message: message.trim() }));
  }

  return (
    <Modal onClose={onClose} closeButton width={520}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <ModalTitle>New request</ModalTitle>
        <Field label="Subject" error={errors.subject}>
          <Input value={subject} invalid={!!errors.subject} autoFocus placeholder="e.g. Question about a statement" onChange={(e) => { setSubject(e.target.value); setErrors((p) => ({ ...p, subject: undefined })); }} />
        </Field>
        <SelectField label="About" value={about} options={aboutOptions} onChange={(e) => setAbout(e.target.value)} />
        <Field label="Message" error={errors.message}>
          <Textarea value={message} invalid={!!errors.message} rows={4} placeholder="Write your message…" onChange={(e) => { setMessage(e.target.value); setErrors((p) => ({ ...p, message: undefined })); }} />
        </Field>
        <ModalActions>
          <Button size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="lg" variant="primary" pending={pending}>
            Send request
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
