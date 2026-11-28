"use client";

import { useState } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { usePending } from "@/lib/use-pending";
import { commissionFor, eur, type Appeal } from "@/features/admin/bookings/data/booking";
import { DialogIcon, DialogStack, DialogText } from "@/components/ui/dialog-parts";

export type AppealRuling = "agent" | "supplier" | "custom";

/** Final-decision dialog: the admin must leave a note both sides will see. */
export function AppealDecisionModal({
  appeal: a,
  ruling,
  onCancel,
  onRecord,
}: {
  appeal: Appeal;
  ruling: AppealRuling;
  onCancel: () => void;
  onRecord: () => void;
}) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [amount, setAmount] = useState("");
  const [amountError, setAmountError] = useState("");
  const { pending, run } = usePending();

  const submit = () => {
    const value = Number(amount.replace(/[^\d.]/g, ""));
    const badAmount = ruling === "custom" && !(value > 0);
    setAmountError(badAmount ? "Enter the booking value you are awarding." : "");
    setError(note.trim() ? "" : "Add a note, both sides will see it.");
    if (badAmount || !note.trim()) return;
    run(onRecord);
  };

  return (
    <Modal onClose={onCancel}>
      <DialogStack>
        <DialogIcon tone={ruling === "supplier" ? "warning" : "success"} />
        <ModalTitle>{ruling === "custom" ? "Decide on a custom value?" : `Decide for the ${ruling}?`}</ModalTitle>
        <DialogText>
          {ruling === "custom"
            ? `Miles and the supplier's commission are recalculated from the value you enter, between ${eur(a.supplierValue)} and ${eur(a.agentValue)}. This is final.`
            : ruling === "agent"
            ? `${a.miles} miles are credited to ${a.agent} and ${a.supplier} is billed ${eur(commissionFor(a.agentValue))}. This is final.`
            : `The rejection stands. ${a.agent} receives no miles and ${a.supplier} pays no commission. This is final.`}
        </DialogText>
        {ruling === "custom" && (
          <Field label="Booking value to award" hint={`The agent says ${eur(a.agentValue)}, the supplier says ${eur(a.supplierValue)}.`} error={amountError}>
            <Input inputMode="decimal" value={amount} invalid={!!amountError} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
          </Field>
        )}
        <Field label="Note for both sides" error={error}>
          <Textarea
            rows={3}
            value={note}
            invalid={!!error}
            onChange={(e) => {
              setNote(e.target.value);
              setError("");
            }}
          />
        </Field>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={submit}>
          Record decision
        </Button>
      </ModalActions>
    </Modal>
  );
}
