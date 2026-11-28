"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import type { Agency } from "../data/agencies";

/** Agency contact details stay with Beverly, so vendors ask for an introduction instead. */
export function IntroduceDialog({
  agency,
  onClose,
  onSent,
}: {
  agency: Agency;
  onClose: () => void;
  onSent: (message: string) => void;
}) {
  const [note, setNote] = useState("");

  return (
    <Modal onClose={onClose} width={520} closeButton>
      <ModalTitle>Ask Beverly to introduce you to {agency.name}?</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        Beverly will pass your request on. You will not see their contact details, and the agency decides whether to reply.
      </p>
      <div className="mt-5">
        <Field label="Message for Beverly (optional)">
          <Textarea
            placeholder="What would you like to talk to them about?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" onClick={() => onSent(`Introduction to ${agency.name} requested`)}>
          Send request
        </Button>
      </ModalActions>
    </Modal>
  );
}
