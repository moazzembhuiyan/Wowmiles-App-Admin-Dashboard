"use client";

import { useState } from "react";
import { Button, Field, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { eur, type Booking } from "@/features/admin/bookings/types";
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
  onConfirm: (bookings: Booking[], reason: string, idempotencyKey: string) => Promise<void>;
  onCorrect: (booking: Booking, code: string, details: string, amount?: number) => Promise<void>;
  onReject: (booking: Booking, reason: string) => Promise<void>;
};

/** Renders whichever confirm / correct / reject dialog is active. */
export function DecisionDialogs({ dialog, onClose, onConfirm, onCorrect, onReject }: DecisionDialogsProps) {
  if (!dialog) return null;
  switch (dialog.kind) {
    case "confirm":
      return <ConfirmDialog bookings={dialog.bookings} onCancel={onClose} onConfirm={onConfirm} />;
    case "correct":
      return <CorrectionDialog booking={dialog.booking} onCancel={onClose} onSend={onCorrect} />;
    case "reject":
      return <RejectDialog booking={dialog.booking} onCancel={onClose} onReject={onReject} />;
  }
}

/** Confirm on the supplier's behalf (AD11). The reason is stored on every booking as the override note. */
function ConfirmDialog({
  bookings,
  onCancel,
  onConfirm,
}: {
  bookings: Booking[];
  onCancel: () => void;
  onConfirm: DecisionDialogsProps["onConfirm"];
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  const single = bookings.length === 1 ? bookings[0] : null;
  const miles = bookings.reduce((sum, b) => sum + b.miles, 0);
  const value = bookings.reduce((sum, b) => sum + b.value, 0);
  const commission = bookings.reduce((sum, b) => sum + b.commission, 0);

  const submit = async () => {
    if (!reason.trim()) return setError("Say why you are confirming on the supplier’s behalf.");
    setPending(true);
    await onConfirm(bookings, reason.trim(), key);
    setPending(false);
  };

  return (
    <Modal onClose={onCancel}>
      <DialogStack>
        <DialogIcon tone="success" />
        <ModalTitle>
          {single ? `Confirm on ${single.supplier}’s behalf?` : `Confirm ${bookings.length} reservations?`}
        </ModalTitle>
        <DialogText>
          {single
            ? `${single.supplier} has not verified ${single.ref} in time. You are confirming it as a genuine booking for ${eur(single.value)} so the agent is not left waiting.`
            : `The suppliers have not verified these reservations in time. You are confirming them as genuine bookings worth ${eur(value)} so agents are not left waiting.`}
        </DialogText>
        <DialogSummary
          rows={[
            { label: single ? "Miles to the agent" : "Miles to agents", value: miles.toLocaleString("en"), emphasis: true },
            { label: "Supplier commission", value: eur(commission) },
          ]}
        />
        <Field label="Reason" error={error}>
          <Textarea
            rows={2}
            value={reason}
            invalid={!!error}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
          />
        </Field>
        <DialogNotice>
          Miles credit as pending and cannot be withdrawn without a reversal.{" "}
          {single ? `${single.supplier} is` : "Suppliers are"} notified.
        </DialogNotice>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={submit}>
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
  onReject: DecisionDialogsProps["onReject"];
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (!reason.trim()) return setError("Add a reason, the agent will see it.");
    setPending(true);
    await onReject(booking, reason.trim());
    setPending(false);
  };

  return (
    <Modal onClose={onCancel}>
      <DialogStack>
        <DialogIcon tone="error" />
        <ModalTitle>Reject {booking.ref}?</ModalTitle>
        <DialogText>
          The agent will not receive any miles and can appeal the decision. {booking.supplier} is told the
          reservation was rejected.
        </DialogText>
        <Field label="Reason" error={error}>
          <Textarea
            rows={2}
            value={reason}
            invalid={!!error}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
          />
        </Field>
      </DialogStack>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" variant="danger" pending={pending} onClick={submit}>
          Reject booking
        </Button>
      </ModalActions>
    </Modal>
  );
}
