"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { cn } from "@/lib/cn";
import { correctionReasons, milesFor, type Booking } from "@/features/admin/bookings/data/booking";
import { DialogIcon, DialogStack, DialogText } from "@/components/ui/dialog-parts";

function ReasonOption({ label, active, onSelect }: { label: string; active: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-[16px] leading-6 text-ink transition-colors",
        active ? "border-2 border-brand bg-brand-subtle" : "border-hairline bg-surface hover:bg-surface-alt",
      )}
    >
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
          active ? "border-brand" : "border-ink-tertiary/40",
        )}
      >
        {active && <span className="size-2.5 rounded-full bg-brand" />}
      </span>
      {label}
    </button>
  );
}

/** Ask the agent to fix and resubmit a booking (AD12). */
export function CorrectionDialog({
  booking,
  onCancel,
  onSend,
}: {
  booking: Booking;
  onCancel: () => void;
  onSend: () => void;
}) {
  const [reason, setReason] = useState(0);
  const [amount, setAmount] = useState("2,850");
  const [message, setMessage] = useState(
    "The confirmation shows €2,850 paid, not €3,200. Please upload the final invoice.",
  );
  const [error, setError] = useState("");

  const numeric = Number(amount.replace(/[^\d.]/g, ""));
  const liveMiles = numeric > 0 ? milesFor(numeric) : 0;

  const submit = () => {
    if (!message.trim()) {
      setError("Add a short message so the agent knows what to fix.");
      return;
    }
    onSend();
  };

  return (
    <Modal onClose={onCancel} width={480}>
      <DialogStack>
        <DialogIcon tone="warning" />
        <div className="flex flex-col gap-3">
          <ModalTitle>What needs correcting?</ModalTitle>
          <DialogText>The agent is asked to fix this and resubmit. Nothing is credited until approved.</DialogText>
        </div>
        <div role="radiogroup" aria-label="Correction reason" className="flex flex-col gap-3">
          {correctionReasons.map((label, i) => (
            <ReasonOption key={label} label={label} active={reason === i} onSelect={() => setReason(i)} />
          ))}
        </div>
        <Field label="Correct amount, if you know it">
          <span className="flex h-14 items-center gap-3 rounded-xl border-2 border-brand bg-surface px-4">
            <span className="text-[16px] text-ink">€</span>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="decimal"
              aria-label="Correct amount in euro"
              className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none"
            />
            <span className="shrink-0 text-[14px] text-ink-tertiary">would be {liveMiles} miles</span>
          </span>
        </Field>
        <Field label="Message to the agent" error={error}>
          <Textarea
            rows={3}
            value={message}
            invalid={!!error}
            onChange={(e) => {
              setMessage(e.target.value);
              setError("");
            }}
          />
        </Field>
        <p className="sr-only">Booking {booking.id}</p>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" onClick={submit}>
          Send correction request
        </Button>
      </ModalActions>
    </Modal>
  );
}
