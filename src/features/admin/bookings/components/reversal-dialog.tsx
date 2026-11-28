"use client";

import { Button, Modal, ModalActions, ModalTitle } from "@/components/ui";
import type { Reversal } from "@/features/admin/bookings/data/booking";
import { DialogIcon, DialogStack, DialogSummary, DialogText } from "@/components/ui/dialog-parts";

export const money = (n: number) => `€${n.toFixed(2)}`;

/** Details of one reversal, with a process action while it is still open. */
export function ReversalDialog({
  reversal: r,
  onClose,
  onProcess,
}: {
  reversal: Reversal;
  onClose: () => void;
  onProcess: () => void;
}) {
  const toProcess = r.status === "To process";

  return (
    <Modal onClose={onClose}>
      <DialogStack>
        <DialogIcon tone={toProcess ? "warning" : "success"} />
        <ModalTitle>Reversal for {r.id}</ModalTitle>
        <DialogText>
          {r.agency} cancelled this booking on {r.cancelled}. Only unspent miles are taken back.
        </DialogText>
        <DialogSummary
          rows={[
            { label: "Supplier", value: r.supplier },
            { label: "Miles issued", value: String(r.issued) },
            { label: "Still unspent", value: String(r.unspent) },
            { label: "Credit to supplier", value: money(r.credit) },
          ]}
        />
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Close
        </Button>
        {toProcess && (
          <Button size="lg" variant="primary" onClick={onProcess}>
            Process reversal
          </Button>
        )}
      </ModalActions>
    </Modal>
  );
}
