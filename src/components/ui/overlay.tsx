"use client";

import type { ReactNode } from "react";
import { Modal } from "./modal";

/** Dialog or right-side drawer with a titled header, scrolling body and optional footer. */
export function Overlay({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  drawer = false,
  width = 520,
}: {
  open?: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  drawer?: boolean;
  width?: number;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      label={title}
      width={width}
      variant={drawer ? "drawer" : "dialog"}
      padded={false}
      closeButton
    >
      <div className="border-b border-hairline px-6 py-5 pr-14">
        <h2 className="text-[18px] font-semibold leading-[26px] tracking-[-0.108px] text-ink">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[14px] leading-5 text-ink-tertiary">{subtitle}</p>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
      {footer && <div className="flex justify-end gap-3 border-t border-hairline px-6 py-4">{footer}</div>}
    </Modal>
  );
}
