"use client";

import { useState } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle } from "@/components/ui";

/** Asks how much to add to a campaign budget. Mount only while open. */
export function TopUpDialog({
  currentBudget,
  onClose,
  onSubmit,
}: {
  currentBudget: string;
  onClose: () => void;
  /** Resolves to an error message, or null when the top-up went through. */
  onSubmit: (amount: number, idempotencyKey: string) => Promise<string | null>;
}) {
  const [amount, setAmount] = useState("1,000");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // One key per intent: reused when retrying the same amount, replaced when the amount changes.
  const [key, setKey] = useState(() => crypto.randomUUID());

  async function submit() {
    const value = Number(amount.replace(/[€,\s]/g, ""));
    if (!(value >= 10)) return setError("Enter at least €10.");
    setBusy(true);
    setError((await onSubmit(value, key)) ?? "");
    setBusy(false);
  }

  return (
    <Modal onClose={onClose} closeButton>
      <ModalTitle>Top up budget</ModalTitle>
      <p className="mb-5 mt-2 text-[15px] leading-6 text-ink-tertiary">
        Added to the current {currentBudget} budget and billed with your next commission statement.
      </p>
      <Field label="Amount" error={error}>
        <Input
          size="lg"
          value={amount}
          invalid={!!error}
          inputMode="decimal"
          autoFocus
          onChange={(e) => {
            setAmount(e.target.value);
            setKey(crypto.randomUUID());
            setError("");
          }}
        />
      </Field>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={busy} onClick={submit}>
          Top up
        </Button>
      </ModalActions>
    </Modal>
  );
}
