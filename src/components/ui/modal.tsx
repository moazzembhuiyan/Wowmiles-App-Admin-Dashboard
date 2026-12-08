"use client";

import { X } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useMounted } from "@/lib/use-mounted";

const TitleIdContext = createContext<string | undefined>(undefined);

type ModalProps = {
  /** Conditionally mount the modal or drive it with `open`. */
  open?: boolean;
  onClose: () => void;
  /** Accessible name. Omit when the content renders a `ModalTitle`. */
  label?: string;
  /** Max width in px (dialog variant). */
  width?: number;
  /** `drawer` slides in from the right edge at full height. */
  variant?: "dialog" | "drawer";
  /** Apply the default 28px content padding. Turn off for custom header/footer layouts. */
  padded?: boolean;
  /** Render an X button in the top-right corner. */
  closeButton?: boolean;
  children: ReactNode;
};

/**
 * Accessible modal: portal, role=dialog + aria-modal, focus moves into the
 * dialog on open and returns on close, Esc and backdrop click close it, and
 * page scroll is locked while open.
 */
export function Modal({
  open = true,
  onClose,
  label,
  width = 440,
  variant = "dialog",
  padded = true,
  closeButton = false,
  children,
}: ModalProps) {
  const titleId = useId();
  const mounted = useMounted();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;
  const drawer = variant === "drawer";

  return createPortal(
    <div
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className={cn("fixed inset-0 z-50 flex bg-ink/80", drawer ? "justify-end" : "items-center justify-center p-4")}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-labelledby={label ? undefined : titleId}
        tabIndex={-1}
        style={drawer ? undefined : { maxWidth: width }}
        className={cn(
          "relative flex w-full flex-col overflow-y-auto bg-surface outline-none shadow-[0_24px_64px_rgba(16,24,40,0.28)]",
          drawer ? "h-full max-w-[460px]" : "max-h-full rounded-[24px]",
          padded && "p-7",
        )}
      >
        <TitleIdContext.Provider value={titleId}>
          {closeButton && (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-lg text-ink-tertiary hover:bg-surface-alt"
            >
              <X size={18} />
            </button>
          )}
          {children}
        </TitleIdContext.Provider>
      </div>
    </div>,
    document.body,
  );
}

/** Heading that names the surrounding `Modal` (sets aria-labelledby automatically). */
export function ModalTitle({ children }: { children: ReactNode }) {
  const id = useContext(TitleIdContext);
  return (
    <h2 id={id} className="pr-8 text-[22px] font-bold leading-8 tracking-[-0.4px] text-ink">
      {children}
    </h2>
  );
}

/** Footer row: children share the width equally (use `Button size="lg"`). */
export function ModalActions({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex gap-3 [&>*]:flex-1">{children}</div>;
}
