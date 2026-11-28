"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";

export type DecisionKind = "reject" | "document" | "suspend";

const copy: Record<DecisionKind, { title: (name: string) => string; lead: string; cta: string; label: string }> = {
  reject: {
    title: (name) => `Reject ${name}?`,
    lead: "The agency is notified and its agents cannot sign in.",
    cta: "Reject agency",
    label: "Reason for rejecting",
  },
  document: {
    title: (name) => `Ask ${name} for a better document`,
    lead: "The primary contact gets an email asking them to upload a clearer copy.",
    cta: "Send request",
    label: "What should they upload?",
  },
  suspend: {
    title: (name) => `Suspend ${name}?`,
    lead: "All agent accounts are signed out until you lift the suspension.",
    cta: "Suspend access",
    label: "Reason for suspending",
  },
};

type Props = {
  kind: DecisionKind | null;
  agencyName: string;
  onClose: () => void;
  onSubmit: (kind: DecisionKind) => void;
};

export function AgencyDecisionDialog({ kind, ...rest }: Props) {
  return (
    <Modal open={kind !== null} onClose={rest.onClose} closeButton>
      {kind && <Body key={kind} kind={kind} {...rest} />}
    </Modal>
  );
}

function Body({ kind, agencyName, onClose, onSubmit }: Props & { kind: DecisionKind }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const text = copy[kind];

  const submit = () => {
    if (!note.trim()) return setError("A short note is required.");
    onSubmit(kind);
  };

  return (
    <>
      <ModalTitle>{text.title(agencyName)}</ModalTitle>
      <p className="mt-2 text-[16px] leading-6 text-ink-tertiary">{text.lead}</p>
      <div className="mt-5">
        <Field label={text.label} error={error}>
          <Textarea
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setError("");
            }}
            rows={3}
            invalid={!!error}
          />
        </Field>
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>Cancel</Button>
        <Button size="lg" variant={kind === "document" ? "primary" : "danger"} onClick={submit}>
          {text.cta}
        </Button>
      </ModalActions>
    </>
  );
}
