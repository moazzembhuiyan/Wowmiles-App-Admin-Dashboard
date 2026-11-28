import type { ReactNode } from "react";

/** Horizontally scrolling wrapper for hand-written tables. Prefer `DataTable`. */
export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}

export const thClass =
  "whitespace-nowrap px-5 py-3 text-left text-[11px] font-bold uppercase leading-[14px] tracking-[0.99px] text-ink-tertiary";
export const tdClass = "px-5 py-3.5 text-[14px] leading-5 text-ink";
