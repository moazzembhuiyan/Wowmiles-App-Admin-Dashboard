"use client";

import { useState } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle } from "@/components/ui";

type TopUpModalProps = {
  currentBudget: string;
  publisher: string;
  onClose: () => void;
  onSubmit: (amount: number) => void;
};

/** Asks for an amount to add to a campaign budget. */
export function TopUpModal({ currentBudget, publisher, onClose, onSubmit }: TopUpModalProps) {
  const [amount, setAmount] = useState("1,000");
  const [error, setError] = useState("");

  const submit = () => {
    const n = Number(amount.replace(/[€,\s]/g, ""));
    if (!(n > 0)) return setError("Enter an amount above 0.");
    setError("");
    onSubmit(n);
  };

  return (
    <Modal onClose={onClose} closeButton>
      <ModalTitle>Top up budget</ModalTitle>
      <p className="mb-5 mt-2 text-[15px] leading-6 text-ink-tertiary">
        Added to the {currentBudget} budget and charged to {publisher}&rsquo;s balance.
      </p>
      <Field label="Amount" error={error}>
        <Input
          size="lg"
          value={amount}
          invalid={!!error}
          inputMode="decimal"
          onChange={(e) => setAmount(e.target.value)}
          autoFocus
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
