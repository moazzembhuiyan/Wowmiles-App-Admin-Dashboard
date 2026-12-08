"use client";

import { useRef, useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, SelectField, Textarea } from "@/components/ui";
import { newIdempotencyKey as newKey } from "@/redux/api/baseApi";
import { useRewardActions } from "./actions";
import type { DisputeOutcome, Redemption } from "./types";

const OUTCOMES: { value: DisputeOutcome; label: string; help: string }[] = [
  { value: "refund", label: "Refund the agent", help: "The miles go back to the agent and the redemption closes as refunded." },
  { value: "settle", label: "Settle with the provider", help: "The guests came: the redemption is marked delivered and the provider is paid." },
  { value: "reject", label: "Reject the dispute", help: "The dispute is closed and the redemption stays as it was." },
];

export const OUTCOME_LABEL: Record<DisputeOutcome, string> = { refund: "Refunded", settle: "Settled", reject: "Rejected" };

/** The admin decision on an open dispute. The key is created once per dialog so a retry cannot apply the outcome twice. */
export function DisputeResolveDialog({
  redemption: r,
  onClose,
  onResolved,
}: {
  redemption: Redemption;
  onClose: () => void;
  onResolved: (outcome: DisputeOutcome, note: string) => void;
}) {
  const { resolveDispute } = useRewardActions();
  const [outcome, setOutcome] = useState<DisputeOutcome>("refund");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const keyRef = useRef(newKey());

  const missing = note.trim().length === 0;
  const help = OUTCOMES.find((o) => o.value === outcome)?.help;

  const submit = async () => {
    setSubmitted(true);
    if (missing) return;
    setPending(true);
    setFailure("");
    const res = await resolveDispute(r.id, outcome, note.trim(), keyRef.current);
    setPending(false);
    if (!res.ok) return setFailure(res.error);
    onResolved(outcome, note.trim());
  };

  return (
    <Modal onClose={onClose} width={520} closeButton>
      <ModalTitle>Resolve dispute on {r.publicId}</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        {r.dispute?.reason}
        {r.dispute?.details ? `: ${r.dispute.details}` : ""}
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <SelectField
          size="lg"
          label="Outcome"
          hint={help}
          value={outcome}
          options={OUTCOMES.map((o) => ({ value: o.value, label: o.label }))}
          onChange={(e) => setOutcome(e.target.value as DisputeOutcome)}
        />
        <Field label="Note" error={submitted && missing ? "Explain the decision. The note is kept in the record." : undefined}>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Provider confirmed the guests did not arrive."
            invalid={submitted && missing}
          />
        </Field>
      </div>
      {failure && <p className="mt-3 text-[14px] text-error">{failure}</p>}
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={submit}>
          Resolve dispute
        </Button>
      </ModalActions>
    </Modal>
  );
}
