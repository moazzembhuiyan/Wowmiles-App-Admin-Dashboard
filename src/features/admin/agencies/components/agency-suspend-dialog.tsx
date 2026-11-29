"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";

type Props = {
  open: boolean;
  agencyName: string;
  onClose: () => void;
  onSubmit: (reason: string) => void;
};

export function AgencySuspendDialog({ open, ...rest }: Props) {
  return (
    <Modal open={open} onClose={rest.onClose} closeButton>
      {open && <Body {...rest} />}
    </Modal>
  );
}

function Body({ agencyName, onClose, onSubmit }: Omit<Props, "open">) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (!reason.trim()) return setError("A reason is required.");
    onSubmit(reason.trim());
  };

  return (
    <>
      <ModalTitle>Suspend {agencyName}?</ModalTitle>
      <p className="mt-2 text-[16px] leading-6 text-ink-tertiary">
        The agency account is signed out and cannot sign in until you unsuspend it. Its approval, miles and bookings are kept.
      </p>
      <div className="mt-5">
        <Field label="Reason for suspending" error={error}>
          <Textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            rows={3}
            invalid={!!error}
          />
        </Field>
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>Cancel</Button>
        <Button size="lg" variant="danger" onClick={submit}>Suspend agency</Button>
      </ModalActions>
    </>
  );
}
