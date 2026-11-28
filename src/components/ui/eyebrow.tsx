import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small uppercase label used above values and as table/section captions. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-[11px] font-bold uppercase leading-[14px] tracking-[0.99px] text-ink-tertiary", className)}>
      {children}
    </p>
  );
}
