import type { ReactNode } from "react";

/** Settings row inside a card: title + hint left, control or value right (stacks on mobile). */
export function SettingRow({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-hairline px-5 py-3.5 first:border-t-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <p className="text-[16px] font-medium leading-6 text-ink">{title}</p>
        {hint && <p className="text-[14px] leading-5 text-ink-tertiary">{hint}</p>}
      </div>
      <div className="shrink-0 text-[14px] font-medium text-ink">{children}</div>
    </div>
  );
}
