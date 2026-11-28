"use client";

import { useState } from "react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle } from "@/components/ui";

export type Terms = { rate: string; fee: string };

type EditTermsDialogProps = {
  open: boolean;
  vendorName: string;
  terms: Terms;
  onClose: () => void;
  onSave: (terms: Terms) => void;
};

function EditTermsForm({ vendorName, terms, onClose, onSave }: Omit<EditTermsDialogProps, "open">) {
  const [rate, setRate] = useState(terms.rate);
  const [fee, setFee] = useState(terms.fee);
  const valid = rate !== "" && Number(rate) >= 0;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <ModalTitle>Edit terms</ModalTitle>
        <p className="text-[14px] leading-5 text-ink-tertiary">{vendorName} · changes create contract version 3</p>
      </div>
      <Field label="Commission rate (%)">
        <Input inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
      </Field>
      <Field label="Annual subscription (EUR)">
        <Input inputMode="numeric" value={fee} onChange={(e) => setFee(e.target.value)} />
      </Field>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" disabled={!valid} onClick={() => onSave({ rate, fee })}>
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
