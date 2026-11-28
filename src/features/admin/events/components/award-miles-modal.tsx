"use client";

import { useState } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle, Select } from "@/components/ui";
import type { Attendee } from "@/features/admin/events/data/events";
import { euro, MILE_VALUE } from "@/features/admin/events/data/format";

const DEFAULT_MILES = "200";

type AwardMilesModalProps = {
  sponsor: string;
  /** Checked-in agents that have not been awarded yet. */
  candidates: Attendee[];
  initialId: string | null;
  /** Remaining sponsor budget in euro. */
  budgetLeft: number;
  onClose: () => void;
  onAward: (agentId: string, miles: number) => void;
};

/** Mount only while open; remounting resets the form. */
export function AwardMilesModal({ sponsor, candidates, initialId, budgetLeft, onClose, onAward }: AwardMilesModalProps) {
  const [agentId, setAgentId] = useState(initialId ?? "");
  const [miles, setMiles] = useState(DEFAULT_MILES);
  const [error, setError] = useState("");

  const submit = () => {
    const n = Number(miles);
    if (!agentId) return setError("Choose an agent to award.");
    if (!Number.isInteger(n) || n < 100 || n > 1000 || n % 100 !== 0) {
      return setError("Enter 100 to 1,000 miles, in steps of 100.");
    }
    if (n * MILE_VALUE > budgetLeft) return setError(`This award is over the remaining budget of ${euro(budgetLeft)}.`);
    onAward(agentId, n);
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
          <Field label="Miles" hint="100 to 1,000, in steps of 100" error={error}>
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
        </div>
      )}
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" disabled={candidates.length === 0} onClick={submit}>
          Award miles
        </Button>
      </ModalActions>
    </Modal>
  );
}
