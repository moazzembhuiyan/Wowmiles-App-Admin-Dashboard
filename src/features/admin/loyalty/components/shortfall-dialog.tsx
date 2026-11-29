"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { fmt, type OpenShortfall } from "@/features/admin/loyalty/types";

export type ShortfallResolution = "recovered" | "write_off";
export type ShortfallTarget = { agent: string; shortfalls: OpenShortfall[]; resolution: ShortfallResolution };

type Props = {
  target: ShortfallTarget | null;
  onClose: () => void;
  onConfirm: (target: ShortfallTarget, note: string) => Promise<void>;
};

export function ShortfallDialog({ target, onClose, onConfirm }: Props) {
  return (
    <Modal open={target !== null} onClose={onClose} width={520} closeButton>
      {target && <Body key={`${target.agent}-${target.resolution}`} target={target} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  );
}

function Body({ target, onClose, onConfirm }: Props & { target: ShortfallTarget }) {
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const writeOff = target.resolution === "write_off";
  const total = target.shortfalls.reduce((n, s) => n + s.amount, 0);

  const submit = async () => {
    setPending(true);
    await onConfirm(target, note);
    setPending(false);
  };

  return (
    <>
      <ModalTitle>{writeOff ? "Write off this shortfall?" : "Mark this shortfall recovered?"}</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        {target.agent} has {target.shortfalls.length === 1 ? "an open shortfall" : `${target.shortfalls.length} open shortfalls`} of {fmt(total)} miles.{" "}
        {writeOff
          ? "Writing it off means the miles will not be collected. The flag is cleared and the action is recorded in the audit log."
          : "Use this when the miles have been made good outside the wallet. The flag is cleared and the action is recorded in the audit log."}
      </p>
      <div className="mt-4">
        <Field label="Note for the audit log (optional)">
          <Textarea rows={2} value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} className="resize-none" />
        </Field>
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>Cancel</Button>
        <Button size="lg" variant={writeOff ? "danger" : "primary"} pending={pending} onClick={submit}>
          {writeOff ? "Write off" : "Mark recovered"}
        </Button>
      </ModalActions>
    </>
  );
}
