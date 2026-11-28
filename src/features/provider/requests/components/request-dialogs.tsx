"use client";

import type { ProviderRequest } from "../data/requests";
import { AttendedDialog, DisputeDialog } from "./attendance-dialogs";
import { ChangeRequestDialog } from "./change-request-dialog";
import { ConfirmRequestDialog } from "./confirm-request-dialog";
import { RejectRequestDialog } from "./reject-request-dialog";

export type RequestDialogState = { kind: "confirm" | "change" | "reject" | "attended" | "dispute"; request: ProviderRequest };

/** Mounts whichever decision dialog is open; each dialog owns its form state and calls the backend itself. */
export function RequestDialogs({
  dialog,
  onClose,
  onDone,
}: {
  dialog: RequestDialogState | null;
  onClose: () => void;
  /** Called with a confirmation message after the backend accepted the decision. */
  onDone: (message: string) => void;
}) {
  if (!dialog) return null;
  const { kind, request } = dialog;
  if (kind === "confirm") return <ConfirmRequestDialog request={request} onClose={onClose} onDone={onDone} />;
  if (kind === "change") return <ChangeRequestDialog request={request} onClose={onClose} onDone={onDone} />;
  if (kind === "attended") return <AttendedDialog request={request} onClose={onClose} onDone={onDone} />;
  if (kind === "dispute") return <DisputeDialog request={request} onClose={onClose} onDone={onDone} />;
  return <RejectRequestDialog request={request} onClose={onClose} onDone={onDone} />;
}
