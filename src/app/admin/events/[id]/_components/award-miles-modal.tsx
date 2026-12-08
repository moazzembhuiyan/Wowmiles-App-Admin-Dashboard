"use client";

import { useState } from "react";
import { newIdempotencyKey as newKey } from "@/redux/api/baseApi";
import { Button, Field, Input, Modal, ModalActions, ModalTitle, Select } from "@/components/ui";
import type { Attendee } from "@/app/admin/events/_components/types";
import { euro, MILE_VALUE } from "@/app/admin/events/_components/format";


type AwardMilesModalProps = {
  sponsor: string;
  /** Checked-in agents that have not been awarded yet. */
  candidates: Attendee[];
  initialId: string | null;
  /** Remaining sponsor budget in euro. */
  budgetLeft: number;
  onClose: () => void;
  award: { min: number; max: number; step: number };
  /** Resolves to an error message, or null on success. */
  onAward: (agentId: string, miles: number, reason: string, idempotencyKey: string) => Promise<string | null>;
};

/** Mount only while open; remounting resets the form. */
export function AwardMilesModal({ sponsor, candidates, initialId, budgetLeft, award, onClose, onAward }: AwardMilesModalProps) {
  const [agentId, setAgentId] = useState(initialId ?? "");
  const [miles, setMiles] = useState(String(award.min));
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [key] = useState(newKey);
  const [error, setError] = useState("");

  const fixed = award.min === award.max;
  const hint = fixed
    ? `Fixed at ${award.min.toLocaleString("en-GB")} miles`
    : `${award.min.toLocaleString("en-GB")} to ${award.max.toLocaleString("en-GB")}, in steps of ${award.step}`;

  const submit = async () => {
    const n = Number(miles);
    if (!agentId) return setError("Choose an agent to award.");
    if (!Number.isInteger(n) || n < award.min || n > award.max || (n - award.min) % award.step !== 0) {
      return setError(`Enter ${hint.toLowerCase()}.`);
    }
    if (!reason.trim()) return setError("Add a reason for this award.");
    if (budgetLeft > 0 && n * MILE_VALUE > budgetLeft) return setError(`This award is over the remaining budget of ${euro(budgetLeft)}.`);
    setPending(true);
    const err = await onAward(agentId, n, reason.trim(), key);
    setPending(false);
    if (err) setError(err);
  };

  return (
    <Modal onClose={onClose}>
      <ModalTitle>Award miles</ModalTitle>
      <p className="mt-1 text-[14px] leading-5 text-ink-tertiary">Charged to {sponsor} at €0.10 per mile.</p>
      {candidates.length === 0 ? (
        <p className="mt-5 text-[14px] text-ink-tertiary">Every checked-in agent shown here has already been awarded.</p>
      ) : (
        <div className="mt-5 flex flex-col gap-4">
          <Field label="Agent">
            <Select size="lg" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
              {candidates.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} · {r.agency}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Miles" hint={hint}>
            <Input
              size="lg"
              invalid={!!error}
              inputMode="numeric"
              value={miles}
              onChange={(e) => {
                setMiles(e.target.value);
                setError("");
              }}
            />
          </Field>
          <Field label="Reason" hint="Recorded in the audit log" error={error}>
            <Input
              size="lg"
              invalid={!!error}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError("");
              }}
            />
          </Field>
        </div>
      )}
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} disabled={candidates.length === 0} onClick={submit}>
          Award miles
        </Button>
      </ModalActions>
    </Modal>
  );
}
