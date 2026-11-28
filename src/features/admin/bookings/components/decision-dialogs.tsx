"use client";

import { Button, Modal, ModalActions, ModalTitle } from "@/components/ui";
import { eur, milesFor, type Booking } from "@/features/admin/bookings/data/booking";
import { CorrectionDialog } from "./correction-dialog";
import { DialogIcon, DialogNotice, DialogStack, DialogSummary, DialogText } from "@/components/ui/dialog-parts";

/** The decision an admin is about to take on one or more reservations. */
export type DecisionDialogState =
  | { kind: "confirm"; bookings: Booking[] }
  | { kind: "correct"; booking: Booking }
  | { kind: "reject"; booking: Booking };

type DecisionDialogsProps = {
  dialog: DecisionDialogState | null;
  onClose: () => void;
  onConfirm: (bookings: Booking[]) => void;
  onCorrect: (booking: Booking) => void;
  onReject: (booking: Booking) => void;
};

/** Renders whichever confirm / correct / reject dialog is active. */
export function DecisionDialogs({ dialog, onClose, onConfirm, onCorrect, onReject }: DecisionDialogsProps) {
  if (!dialog) return null;
  switch (dialog.kind) {
    case "confirm":
      return <ConfirmDialog bookings={dialog.bookings} onCancel={onClose} onConfirm={() => onConfirm(dialog.bookings)} />;
    case "correct":
      return <CorrectionDialog booking={dialog.booking} onCancel={onClose} onSend={() => onCorrect(dialog.booking)} />;
    case "reject":
      return <RejectDialog booking={dialog.booking} onCancel={onClose} onReject={() => onReject(dialog.booking)} />;
  }
}

/** Confirm on the supplier's behalf (AD11). */
function ConfirmDialog({
  bookings,
  onCancel,
  onConfirm,
}: {
  bookings: Booking[];
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const single = bookings.length === 1 ? bookings[0] : null;
  const miles = bookings.reduce((sum, b) => sum + milesFor(b.value), 0);
  const value = bookings.reduce((sum, b) => sum + b.value, 0);
  const commission = Math.round(value * 0.005);

  return (
    <Modal onClose={onCancel}>
      <DialogStack>
        <DialogIcon tone="success" />
        <ModalTitle>
          {single ? `Confirm on ${single.supplier}’s behalf?` : `Confirm ${bookings.length} reservations?`}
        </ModalTitle>
        <DialogText>
          {single
            ? `${single.supplier} has not verified ${single.id} within 10 days. You are confirming it as a genuine booking for ${eur(single.value)} so the agent is not left waiting.`
            : `The suppliers have not verified these reservations within 10 days. You are confirming them as genuine bookings worth ${eur(value)} so agents are not left waiting.`}
        </DialogText>
        <DialogSummary
          rows={[
            { label: single ? "Miles to the agent" : "Miles to agents", value: miles.toLocaleString("en"), emphasis: true },
            { label: "Supplier commission", value: eur(commission) },
            { label: "Invoiced", value: "December 2026" },
          ]}
        />
        <DialogNotice>
          Miles credit immediately and cannot be withdrawn without a reversal.{" "}
          {single ? `${single.supplier} is` : "Suppliers are"} notified.
        </DialogNotice>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" onClick={onConfirm}>
          Confirm and credit {miles.toLocaleString("en")} miles
        </Button>
      </ModalActions>
    </Modal>
  );
}

function RejectDialog({
  booking,
  onCancel,
  onReject,
}: {
  booking: Booking;
  onCancel: () => void;
  onReject: () => void;
}) {
  return (
    <Modal onClose={onCancel}>
      <DialogStack>
        <DialogIcon tone="error" />
        <ModalTitle>Reject {booking.id}?</ModalTitle>
        <DialogText>
          The agent will not receive any miles and can appeal the decision. {booking.supplier} is told the
          reservation was rejected.
        </DialogText>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="danger" onClick={onReject}>
          Reject booking
        </Button>
      </ModalActions>
    </Modal>
  );
}
