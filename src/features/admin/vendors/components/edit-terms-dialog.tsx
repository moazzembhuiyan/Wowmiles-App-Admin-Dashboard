"use client";

import { useState } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle } from "@/components/ui";
import { rateError } from "@/features/admin/vendors/types";

export type Terms = { rate: string; reason: string };

type EditTermsDialogProps = {
  open: boolean;
  vendorName: string;
  terms: Terms;
  error?: string;
  onClose: () => void;
  onSave: (terms: Terms) => void;
};

function EditTermsForm({ vendorName, terms, error, onClose, onSave }: Omit<EditTermsDialogProps, "open">) {
  const [rate, setRate] = useState(terms.rate);
  const [reason, setReason] = useState(terms.reason);
  const rateProblem = rate !== terms.rate || rate === "" ? rateError(rate) : "";
  const valid = !rateError(rate) && reason.trim().length >= 3;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <ModalTitle>Edit terms</ModalTitle>
        <p className="text-[14px] leading-5 text-ink-tertiary">{vendorName} · the change is saved as a new rate version</p>
      </div>
      <Field label="Commission rate (%)" error={rateProblem}>
        <Input inputMode="decimal" value={rate} invalid={!!rateProblem} onChange={(e) => setRate(e.target.value)} />
      </Field>
      <Field label="Reason" error={error}>
        <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why the rate changes" />
      </Field>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" disabled={!valid} onClick={() => onSave({ rate, reason: reason.trim() })}>
          Save terms
        </Button>
      </ModalActions>
    </div>
  );
}

/** Mounts a fresh form on every open so the draft always starts from the saved terms. */
export function EditTermsDialog({ open, ...props }: EditTermsDialogProps) {
  return (
    <Modal open={open} onClose={props.onClose} width={440}>
      <EditTermsForm {...props} />
    </Modal>
  );
}
