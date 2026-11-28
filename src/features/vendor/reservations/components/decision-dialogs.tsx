"use client";

import { ConfirmDialog } from "./confirm-dialog";
import { RejectDialog } from "./reject-dialog";
import type { Reservation } from "../data/reservations";

/** The decision the vendor is about to take on a reservation. */
export type DecisionState = { kind: "confirm" | "reject"; reservation: Reservation };

type DecisionDialogsProps = {
  decision: DecisionState | null;
  onClose: () => void;
  onConfirm: (reservation: Reservation) => void;
  onReject: (reservation: Reservation, reason: string) => void;
};

/** Renders whichever confirm / reject dialog is active. */
export function DecisionDialogs({ decision, onClose, onConfirm, onReject }: DecisionDialogsProps) {
  if (!decision) return null;
  const { kind, reservation } = decision;
  return kind === "confirm" ? (
    <ConfirmDialog reservation={reservation} onCancel={onClose} onConfirm={() => onConfirm(reservation)} />
  ) : (
    <RejectDialog reservation={reservation} onCancel={onClose} onReject={(reason) => onReject(reservation, reason)} />
  );
}
