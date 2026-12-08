import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type PillTone = "neutral" | "success" | "warning" | "error" | "brand" | "info";

const tones: Record<PillTone, { pill: string; dot: string }> = {
  neutral: { pill: "bg-surface-alt text-ink-tertiary", dot: "bg-ink-tertiary" },
  success: { pill: "bg-success-subtle text-success-ink", dot: "bg-success" },
  warning: { pill: "bg-warning-subtle text-warning", dot: "bg-warning" },
  error: { pill: "bg-error-subtle text-error", dot: "bg-error" },
  brand: { pill: "bg-brand-subtle text-brand", dot: "bg-brand" },
  info: { pill: "bg-info-subtle text-info-ink", dot: "bg-info" },
};

/** Status badge with an optional leading dot. */
export function Pill({
  tone = "neutral",
  dot = true,
  children,
}: {
  tone?: PillTone;
  dot?: boolean;
  children: ReactNode;
}) {
  const t = tones[tone];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full py-1 pl-2.5 pr-[11px] text-[12px] font-semibold leading-4 tracking-[0.12px]",
        t.pill,
      )}
    >
      {dot && <span className={cn("size-1.5 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}
