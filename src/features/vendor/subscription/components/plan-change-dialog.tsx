"use client";

import { useState } from "react";
import { Button, ConfirmModal, Modal, ModalActions, ModalTitle } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatEur } from "@/lib/format-eur";
import { PLANS, RENEWAL_DATE, type Plan } from "../data/subscription";

export type PlanChange = { plan: Plan; kind: "upgrade" | "downgrade" };

type Props = {
  current: Plan;
  onClose: () => void;
  onConfirm: (change: PlanChange) => void;
};

/** Pick a plan, then confirm. Upgrades apply now; downgrades wait for renewal. Mount it only while open. */
export function PlanChangeDialog({ current, onClose, onConfirm }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const selected = PLANS.find((p) => p.id === selectedId) ?? null;
  const kind = selected && selected.fee > current.fee ? "upgrade" : "downgrade";

  if (confirming && selected) {
    return (
      <ConfirmModal
        title={`${kind === "upgrade" ? "Upgrade" : "Downgrade"} to ${selected.name}?`}
        body={
          kind === "upgrade"
            ? `Your fee moves from ${formatEur(current.fee)} to ${formatEur(selected.fee)} a year and applies immediately. Beverly invoices the pro-rata difference.`
            : `Your fee moves to ${formatEur(selected.fee)} a year from ${RENEWAL_DATE}. You keep ${current.name} until then. Services above the new limit would be paused.`
        }
        confirmLabel={kind === "upgrade" ? "Upgrade plan" : "Schedule downgrade"}
        onCancel={() => setConfirming(false)}
        onConfirm={() => onConfirm({ plan: selected, kind })}
      />
    );
  }

  return (
    <Modal onClose={onClose} width={520} closeButton>
      <ModalTitle>Change plan</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">Your current plan is {current.name}.</p>
      <div role="radiogroup" aria-label="Plans" className="mt-4 flex flex-col gap-2.5">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === current.id;
          const active = plan.id === selectedId;
          return (
            <button
              key={plan.id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={isCurrent}
              onClick={() => setSelectedId(plan.id)}
              className={cn(
                "flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                active ? "border-brand bg-brand-subtle" : "border-hairline hover:bg-surface-alt",
              )}
            >
              <span className="min-w-0">
                <span className="block text-[16px] font-semibold leading-6 text-ink">
                  {plan.name}
                  {isCurrent && <span className="ml-2 text-[12px] font-semibold text-ink-tertiary">Current</span>}
                </span>
                <span className="block text-[14px] leading-5 text-ink-tertiary">{plan.blurb}</span>
              </span>
              <span className="shrink-0 text-[16px] font-semibold text-ink">{formatEur(plan.fee)}</span>
            </button>
          );
        })}
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" disabled={!selected} onClick={() => setConfirming(true)}>
          Continue
        </Button>
      </ModalActions>
    </Modal>
  );
}
