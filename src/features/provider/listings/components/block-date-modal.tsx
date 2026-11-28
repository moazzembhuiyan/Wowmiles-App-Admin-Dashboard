"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Input, Modal, ModalTitle } from "@/components/ui";
import type { BlockedDate } from "../data/availability";

type Errors = Partial<Record<"from" | "to", string>>;

/** Collects a date range and an optional reason to block. */
export function BlockDateModal({ onSubmit, onClose }: { onSubmit: (block: Omit<BlockedDate, "id">) => void; onClose: () => void }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found: Errors = {};
    if (!from) found.from = "Choose the first date to block.";
    if (from && to && to < from) found.to = "The last date cannot be before the first.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({ from, to: to || from, reason: reason.trim() });
  };

  return (
    <Modal onClose={onClose} width={480} closeButton>
      <ModalTitle>Block a date</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        Agents will not be able to pick these dates. Requests you have already confirmed stay confirmed.
      </p>
      <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="From" error={errors.from}>
            <Input type="date" value={from} invalid={!!errors.from} onChange={(e) => { setFrom(e.target.value); setErrors({}); }} />
          </Field>
          <Field label="To (optional)" error={errors.to}>
            <Input type="date" value={to} min={from || undefined} invalid={!!errors.to} onChange={(e) => { setTo(e.target.value); setErrors({}); }} />
          </Field>
        </div>
        <Field label="Reason (optional)">
          <Input value={reason} maxLength={80} placeholder="e.g. Maintenance" onChange={(e) => setReason(e.target.value)} />
        </Field>
        <div className="mt-2 flex gap-3 [&>*]:flex-1">
          <Button size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button size="lg" variant="primary" type="submit">
            Block date
          </Button>
        </div>
      </form>
    </Modal>
  );
}
