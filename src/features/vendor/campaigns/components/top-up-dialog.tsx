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
  onSubmit: (amount: number) => void;
}) {
  const [amount, setAmount] = useState("1,000");
  const [error, setError] = useState("");

  function submit() {
    const value = Number(amount.replace(/[€,\s]/g, ""));
    if (!(value > 0)) return setError("Enter an amount above 0.");
    onSubmit(value);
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
            setError("");
          }}
        />
      </Field>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" onClick={submit}>
          Top up
        </Button>
      </ModalActions>
    </Modal>
  );
}
