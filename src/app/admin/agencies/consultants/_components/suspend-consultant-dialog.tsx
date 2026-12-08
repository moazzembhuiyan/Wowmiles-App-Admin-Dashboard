"use client";

import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Button, DetailRow, Field, Modal, ModalActions, ModalTitle, Select } from "@/components/ui";
import { nf, suspendReasons, type Consultant } from "@/app/admin/agencies/_components/consultant-types";

type Props = {
  consultant: Consultant | null;
  onClose: () => void;
  onConfirm: (consultant: Consultant, reason: string) => void;
};

export function SuspendConsultantDialog({ consultant, onClose, onConfirm }: Props) {
  return (
    <Modal open={consultant !== null} onClose={onClose} width={480} closeButton>
      {consultant && <Body key={consultant.id} consultant={consultant} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  );
}

function Body({ consultant, onClose, onConfirm }: Props & { consultant: Consultant }) {
  const [reason, setReason] = useState(suspendReasons[0]);
  return (
    <>
      <span className="flex size-[52px] items-center justify-center rounded-2xl bg-warning-subtle text-warning">
        <AlertTriangle size={22} />
      </span>
      <div className="mt-5">
        <ModalTitle>Suspend {consultant.name}?</ModalTitle>
      </div>
      <p className="mt-3 text-[16px] leading-6 text-ink-tertiary">
        They will be signed out and cannot register bookings or redeem rewards until you lift it.
      </p>

      <div className="mt-5 rounded-2xl border border-hairline">
        <p className="px-5 pb-1 pt-4 text-[17px] font-semibold leading-6 text-ink">What happens</p>
        <DetailRow inset label="Miles they hold" sub="Kept, not cleared" value={nf(consultant.miles)} />
        <DetailRow inset label="Pending bookings" sub="Stay pending until resolved" value={String(consultant.pendingBookings)} />
        <DetailRow inset label="Status points" sub="Unchanged" value={nf(consultant.statusPoints)} />
      </div>

      <div className="mt-5">
        <Field label="Reason">
          <Select value={reason} onChange={(e) => setReason(e.target.value)}>
            {suspendReasons.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        </Field>
      </div>

      <ModalActions>
        <Button size="lg" onClick={onClose}>Cancel</Button>
        <Button size="lg" variant="danger" onClick={() => onConfirm(consultant, reason)}>
          Suspend access
        </Button>
      </ModalActions>
    </>
  );
}
