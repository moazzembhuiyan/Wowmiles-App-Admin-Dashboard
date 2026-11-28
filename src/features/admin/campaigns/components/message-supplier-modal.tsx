"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";

type MessageSupplierModalProps = {
  vendor: string;
  initialMessage: string;
  onClose: () => void;
  onSend: (body: string) => void;
};

/** Composes a message to the supplier's partner team. */
export function MessageSupplierModal({ vendor, initialMessage, onClose, onSend }: MessageSupplierModalProps) {
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState("");

  const send = () => {
    if (!message.trim()) return setError("Write a message first.");
    setError("");
    onSend(message.trim());
  };

  return (
    <Modal width={520} onClose={onClose} closeButton>
      <ModalTitle>Message the supplier</ModalTitle>
      <p className="mb-5 mt-2 text-[15px] leading-6 text-ink-tertiary">
        Sent to the {vendor} partner team through the vendor portal.
      </p>
      <Field label="Message" error={error}>
        <Textarea value={message} invalid={!!error} onChange={(e) => setMessage(e.target.value)} rows={5} />
      </Field>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" onClick={send}>
          Send message
        </Button>
      </ModalActions>
    </Modal>
  );
}
