"use client";

import type { ProviderRequest } from "../data/requests";
import { AttendedDialog, DisputeDialog } from "./attendance-dialogs";
import { ChangeRequestDialog } from "./change-request-dialog";
import { ConfirmRequestDialog } from "./confirm-request-dialog";
import { RejectRequestDialog } from "./reject-request-dialog";

export type RequestDialogState = { kind: "confirm" | "change" | "reject" | "attended" | "dispute"; request: ProviderRequest };

export type RequestDecision = {
  confirm: (request: ProviderRequest) => void;
  change: (request: ProviderRequest) => void;
  reject: (request: ProviderRequest) => void;
  attended: (request: ProviderRequest) => void;
  dispute: (request: ProviderRequest) => void;
};

/** Mounts whichever decision dialog is open; each dialog owns its own form state. */
export function RequestDialogs({
  dialog,
  onClose,
  onDecide,
}: {
  dialog: RequestDialogState | null;
  onClose: () => void;
  onDecide: RequestDecision;
}) {
  if (!dialog) return null;
  const { kind, request } = dialog;
  if (kind === "confirm") {
    return <ConfirmRequestDialog request={request} onClose={onClose} onConfirm={() => onDecide.confirm(request)} />;
  }
  if (kind === "change") {
    return <ChangeRequestDialog request={request} onClose={onClose} onSend={() => onDecide.change(request)} />;
  }
  if (kind === "attended") {
    return <AttendedDialog request={request} onClose={onClose} onAttended={() => onDecide.attended(request)} />;
  }
  if (kind === "dispute") {
    return <DisputeDialog request={request} onClose={onClose} onDispute={() => onDecide.dispute(request)} />;
  }
  return <RejectRequestDialog request={request} onClose={onClose} onReject={() => onDecide.reject(request)} />;
}
