"use client";

import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle, Select, Textarea } from "@/components/ui";
import { adjustReasons, fmt, type LoyaltyAgent } from "@/features/admin/loyalty/types";

type Direction = "add" | "remove";

type Props = {
  agent: LoyaltyAgent | null;
  onClose: () => void;
  onApply: (agent: LoyaltyAgent, delta: number, reason: string, note: string, idempotencyKey: string) => Promise<void>;
};

export function AdjustmentDialog({ agent, onClose, onApply }: Props) {
  return (
    <Modal open={agent !== null} onClose={onClose} width={560} closeButton>
      {agent && <Body key={agent.id} agent={agent} onClose={onClose} onApply={onApply} />}
    </Modal>
  );
}

function Body({ agent, onClose, onApply }: Props & { agent: LoyaltyAgent }) {
  const [direction, setDirection] = useState<Direction>("add");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState<string>(adjustReasons.add[0]);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [key] = useState(() => crypto.randomUUID());

  const value = Number(amount);
  const amountValid = /^\d+$/.test(amount) && value > 0;
  const amountError = submitted && !amountValid ? "Enter a whole number above 0." : undefined;
  const noteError = submitted && !note.trim() ? "Add a note for the audit log." : undefined;
  const delta = amountValid ? (direction === "add" ? value : -value) : 0;
  const after = agent.available + delta;

  const changeDirection = (d: Direction) => {
    setDirection(d);
    setReason(adjustReasons[d][0]);
  };

  const submit = async () => {
    setSubmitted(true);
    if (!amountValid || !note.trim()) return;
    setPending(true);
    await onApply(agent, delta, reason, note.trim(), key);
    setPending(false);
  };

  const margin = agent.agency.replace(/ (Ltd\.|Co\.|AS)$/, "");

  return (
    <>
      <ModalTitle>Adjust this balance by hand</ModalTitle>
      <p className="mt-1 text-[14px] leading-5 text-ink-tertiary">
        {agent.name} · available {fmt(agent.available)} miles
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Direction">
          <Select value={direction} onChange={(e) => changeDirection(e.target.value as Direction)} size="lg">
            <option value="add">Add miles</option>
            <option value="remove">Remove miles</option>
          </Select>
        </Field>
        <Field label="Amount" error={amountError}>
          <Input
            size="lg"
            inputMode="numeric"
            value={amount}
            placeholder="250"
            onChange={(e) => setAmount(e.target.value.trim())}
            invalid={!!amountError}
          />
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Reason">
          <Select size="lg" value={reason} onChange={(e) => setReason(e.target.value)}>
            {adjustReasons[direction].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Note for the audit log" error={noteError}>
          <Textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Hilton confirmed WM-47812 on 2 Nov, 11 days after travel."
            invalid={!!noteError}
            className="resize-none"
          />
        </Field>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 rounded-2xl bg-canvas px-4 py-3.5 text-[14px] sm:grid-cols-3">
        <div>
          <dt className="text-ink-tertiary">Available after</dt>
          <dd className={`mt-0.5 font-medium ${after < 0 ? "text-error-ink" : "text-ink"}`}>{fmt(after)} miles</dd>
        </div>
        <div>
          <dt className="text-ink-tertiary">Status points</dt>
          <dd className="mt-0.5 font-medium text-ink">Unchanged at {fmt(agent.statusPoints)}</dd>
        </div>
        <div>
          <dt className="text-ink-tertiary">Tier</dt>
          <dd className="mt-0.5 font-medium text-ink">Stays {agent.tier}</dd>
        </div>
      </dl>

      <div className="mt-4 rounded-2xl bg-warning-subtle p-4">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.99px] text-warning">
          <AlertTriangle size={15} />
          {direction === "add" ? "This is not funded" : after < 0 ? "This takes the balance below zero" : "This removes miles"}
        </p>
        <p className="mt-2 text-[14px] leading-5 text-ink-tertiary">
          {direction === "add"
            ? `A manual add is not backed by a supplier commission, so it comes out of ${margin}'s margin. The entry names you in the audit log.`
            : "The agent will see this entry in their ledger. The entry names you in the audit log."}
        </p>
      </div>

      <ModalActions>
        <Button size="lg" onClick={onClose}>Cancel</Button>
        <Button size="lg" variant="primary" pending={pending} onClick={submit}>
          Apply adjustment
        </Button>
      </ModalActions>
    </>
  );
}
