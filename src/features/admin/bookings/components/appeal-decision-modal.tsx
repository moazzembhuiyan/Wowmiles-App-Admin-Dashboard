"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { commissionFor, eur, type Appeal } from "@/features/admin/bookings/data/booking";
import { DialogIcon, DialogStack, DialogText } from "@/components/ui/dialog-parts";

export type AppealRuling = "agent" | "supplier";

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

  const submit = () => {
    if (!note.trim()) {
      setError("Add a note — both sides will see it.");
      return;
    }
    onRecord();
  };

  return (
    <Modal onClose={onCancel}>
      <DialogStack>
        <DialogIcon tone={ruling === "agent" ? "success" : "warning"} />
        <ModalTitle>Decide for the {ruling}?</ModalTitle>
        <DialogText>
          {ruling === "agent"
            ? `${a.miles} miles are credited to ${a.agent} and ${a.supplier} is billed ${eur(commissionFor(a.agentValue))}. This is final.`
            : `The rejection stands. ${a.agent} receives no miles and ${a.supplier} pays no commission. This is final.`}
        </DialogText>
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
        <Button size="lg" variant="primary" onClick={submit}>
          Record decision
        </Button>
      </ModalActions>
    </Modal>
  );
}
