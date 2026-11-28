"use client";

import type { ProviderRequest } from "../data/requests";
import { ChangeRequestDialog } from "./change-request-dialog";
import { ConfirmRequestDialog } from "./confirm-request-dialog";
import { RejectRequestDialog } from "./reject-request-dialog";

export type RequestDialogState = { kind: "confirm" | "change" | "reject"; request: ProviderRequest };

export type RequestDecision = {
  confirm: (request: ProviderRequest) => void;
  change: (request: ProviderRequest) => void;
  reject: (request: ProviderRequest) => void;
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
  return <RejectRequestDialog request={request} onClose={onClose} onReject={() => onDecide.reject(request)} />;
}
