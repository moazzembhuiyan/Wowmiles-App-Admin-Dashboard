"use client";

import { ArrowLeft, Check, Clock, Info } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Link back to a parent list at the top of a detail page. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex w-fit items-center gap-1.5 text-[14px] font-medium leading-5 text-brand hover:underline"
    >
      <ArrowLeft size={16} />
      {children}
    </Link>
  );
}

/** Amber banner explaining a queue's business rule. */
export function WarningBanner({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-[14px] bg-warning-subtle px-4 py-[13px] text-[14px] leading-5 text-warning-ink">
      <Clock size={18} className="mt-px shrink-0 text-warning" />
      <p>{children}</p>
    </div>
  );
}

/** Quiet grey explanatory note inside a card. */
export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-surface-alt px-3.5 py-3 text-[12px] leading-[18px] text-ink-tertiary">
      <Info size={14} className="mt-0.5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={cn(
        "flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px]",
        checked ? "border-brand bg-brand text-white" : "border-ink-tertiary/40 bg-surface text-transparent",
      )}
    >
      <Check size={12} strokeWidth={3} />
    </button>
  );
}
