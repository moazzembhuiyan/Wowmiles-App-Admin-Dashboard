"use client";

import { SlidersHorizontal } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useDismiss } from "@/lib/use-dismiss";

/** Filter button with a single-choice popover. The first option is the "no filter" value. */
export function FilterMenu({
  label = "Filter",
  heading,
  options,
  value,
  onChange,
}: {
  label?: string;
  heading: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), [root]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-hairline bg-surface px-4 text-[14px] font-semibold text-ink hover:bg-surface-alt"
      >
        <SlidersHorizontal size={16} className="text-ink-tertiary" />
        {label}
        {value !== options[0] && <span className="size-1.5 rounded-full bg-brand" />}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-12 z-20 w-56 rounded-2xl border border-hairline bg-surface p-2 shadow-[0_12px_32px_rgba(16,24,40,0.12)]"
        >
          <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.99px] text-ink-tertiary">{heading}</p>
          {options.map((option) => (
            <button
              key={option}
              type="button"
              role="menuitemradio"
              aria-checked={option === value}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
              className={cn(
                "w-full rounded-lg px-2.5 py-2 text-left text-[14px] hover:bg-surface-alt",
                option === value ? "font-semibold text-brand" : "text-ink",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
