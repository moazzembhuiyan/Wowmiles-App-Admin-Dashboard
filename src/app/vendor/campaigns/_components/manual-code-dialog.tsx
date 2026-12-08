"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle } from "@/components/ui";

/** Type an agent's code by hand. `onSubmit` returns an error message, or null when the code was accepted. */
export function ManualCodeDialog({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (code: string) => Promise<string | null>;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (code.trim().length < 6) return setError("Enter the full code from the agent’s ticket.");
    setBusy(true);
    setError((await onSubmit(code)) ?? "");
    setBusy(false);
  }

  return (
    <Modal onClose={onClose} closeButton>
      <form onSubmit={submit} noValidate>
        <ModalTitle>Enter the code</ModalTitle>
        <p className="mb-5 mt-2 text-[15px] leading-6 text-ink-tertiary">
          Use this when the camera cannot read the QR code. Type the 6-character code printed under it on the agent’s ticket.
        </p>
        <Field label="Agent code" error={error}>
          <Input
            size="lg"
            value={code}
            invalid={!!error}
            autoFocus
            autoCapitalize="characters"
            placeholder="K7M2QX"
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
            }}
          />
        </Field>
        <ModalActions>
          <Button size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="lg" variant="primary" pending={busy}>
            Look up agent
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
