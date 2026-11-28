"use client";

import { ConfirmDialog } from "./confirm-dialog";
import { RejectDialog } from "./reject-dialog";
import type { RejectInput, Reservation } from "../types";

/** The decision the vendor is about to take on a reservation. */
export type DecisionState = { kind: "confirm" | "reject"; reservation: Reservation };

type DecisionDialogsProps = {
  decision: DecisionState | null;
  onClose: () => void;
  onConfirm: (reservation: Reservation, note: string) => Promise<void>;
  onReject: (reservation: Reservation, input: RejectInput) => Promise<void>;
};

/** Renders whichever confirm / reject dialog is active. */
export function DecisionDialogs({ decision, onClose, onConfirm, onReject }: DecisionDialogsProps) {
  if (!decision) return null;
  const { kind, reservation } = decision;
  return kind === "confirm" ? (
    <ConfirmDialog reservation={reservation} onCancel={onClose} onConfirm={(note) => onConfirm(reservation, note)} />
  ) : (
    <RejectDialog reservation={reservation} onCancel={onClose} onReject={(input) => onReject(reservation, input)} />
  );
}
