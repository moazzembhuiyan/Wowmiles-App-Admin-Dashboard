"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";

export type DecisionKind = "reject" | "document";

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
};

type Props = {
  kind: DecisionKind | null;
  agencyName: string;
  /** The agency is already approved, so rejecting it means taking the approval back. */
  approved?: boolean;
  onClose: () => void;
  onSubmit: (kind: DecisionKind, note: string) => void;
};

export function AgencyDecisionDialog({ kind, ...rest }: Props) {
  return (
    <Modal open={kind !== null} onClose={rest.onClose} closeButton>
      {kind && <Body key={kind} kind={kind} {...rest} />}
    </Modal>
  );
}

const revokeCopy = {
  title: (name: string) => `Revoke approval for ${name}?`,
  lead: "The agency goes back to rejected, is notified, and its agents cannot sign in. Miles they already hold are kept.",
  cta: "Revoke approval",
  label: "Reason for revoking",
};

function Body({ kind, agencyName, approved, onClose, onSubmit }: Props & { kind: DecisionKind }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const text = kind === "reject" && approved ? revokeCopy : copy[kind];

  const submit = () => {
    if (!note.trim()) return setError("A short note is required.");
    onSubmit(kind, note.trim());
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
