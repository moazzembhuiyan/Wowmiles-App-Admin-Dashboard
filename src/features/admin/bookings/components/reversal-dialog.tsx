"use client";

import { useState } from "react";
import { Button, Modal, ModalActions, ModalTitle } from "@/components/ui";
import type { Reversal } from "@/features/admin/bookings/types";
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
  onProcess: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const toProcess = r.status !== "Completed" && r.shortfallId !== null;

  return (
    <Modal onClose={onClose}>
      <DialogStack>
        <DialogIcon tone={toProcess ? "warning" : "success"} />
        <ModalTitle>Reversal for {r.ref}</ModalTitle>
        <DialogText>
          {r.agency} cancelled this booking on {r.cancelled}. Only unspent miles are taken back. Closing it writes off whatever the agent still owes.
        </DialogText>
        <DialogSummary
          rows={[
            { label: "Supplier", value: r.supplier },
            { label: "Miles issued", value: String(r.issued) },
            { label: "Taken back", value: String(r.unspent) },
            { label: "Credit to supplier", value: money(r.credit) },
          ]}
        />
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Close
        </Button>
        {toProcess && (
          <Button
            size="lg"
            variant="primary"
            pending={pending}
            onClick={async () => {
              setPending(true);
              await onProcess();
              setPending(false);
            }}
          >
            Close reversal
          </Button>
        )}
      </ModalActions>
    </Modal>
  );
}
