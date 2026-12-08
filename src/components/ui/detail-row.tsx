import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Label (+ optional sub-label) on the left, value on the right. Stack inside a card or panel. */
export function DetailRow({
  label,
  sub,
  value,
  inset = false,
  valueClassName,
}: {
  label: string;
  sub?: string;
  value: ReactNode;
  /** Add 20px side padding, for rows placed directly in a `Card` (no padded parent). */
  inset?: boolean;
  valueClassName?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4 border-t border-hairline py-3.5 first:border-t-0", inset && "px-5")}>
      <div className="min-w-0">
        <p className="text-[16px] font-medium leading-6 text-ink">{label}</p>
        {sub && <p className="text-[14px] leading-5 text-ink-tertiary">{sub}</p>}
      </div>
      <div className={cn("max-w-[55%] text-right text-[14px] font-medium leading-5 text-ink", valueClassName)}>{value}</div>
    </div>
  );
}
