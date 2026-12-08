"use client";

import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { Modal, ModalActions, ModalTitle } from "./modal";

/** Confirmation for destructive or irreversible actions. */
export function ConfirmModal({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel = "Cancel",
  danger,
  onConfirm,
  onCancel,
}: {
  open?: boolean;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} closeButton>
      <ModalTitle>{title}</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">{body}</p>
      <ModalActions>
        <Button size="lg" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button size="lg" variant={danger ? "danger" : "primary"} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </ModalActions>
    </Modal>
  );
}

/** "Created / added" confirmation with a secondary action and Done. */
export function SuccessModal({
  open,
  title,
  body,
  secondary,
  onSecondary,
  onDone,
  width,
}: {
  open?: boolean;
  title: string;
  body: ReactNode;
  secondary: string;
  onSecondary: () => void;
  onDone: () => void;
  width?: number;
}) {
  return (
    <Modal open={open} onClose={onDone} width={width}>
      <div className="flex size-[52px] items-center justify-center rounded-2xl bg-success-subtle text-success">
        <CircleCheck size={24} />
      </div>
      <div className="mt-5">
        <ModalTitle>{title}</ModalTitle>
      </div>
      <p className="mt-3 text-[16px] leading-6 text-ink-tertiary">{body}</p>
      <ModalActions>
        <Button size="lg" onClick={onSecondary}>
          {secondary}
        </Button>
        <Button size="lg" variant="primary" onClick={onDone}>
          Done
        </Button>
      </ModalActions>
    </Modal>
  );
}

/** Read-only label/value dialog. */
export function DetailsModal({
  open,
  title,
  rows,
  onClose,
}: {
  open?: boolean;
  title: string;
  rows: { label: string; value: ReactNode }[];
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} width={480} closeButton>
      <ModalTitle>{title}</ModalTitle>
      <dl className="mt-4">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 border-t border-hairline py-3 text-[14px] leading-5">
            <dt className="text-ink-tertiary">{row.label}</dt>
            <dd className="text-right font-medium text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
      <Button size="lg" variant="primary" className="mt-5 w-full" onClick={onClose}>
        Close
      </Button>
    </Modal>
  );
}
