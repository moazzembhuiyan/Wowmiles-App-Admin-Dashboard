import { CircleCheck, CircleX, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  success: { tile: "bg-success-subtle text-success", Icon: CircleCheck },
  warning: { tile: "bg-warning-subtle text-warning", Icon: TriangleAlert },
  error: { tile: "bg-error-subtle text-error", Icon: CircleX },
};

export type DialogTone = keyof typeof tones;

/** Large tinted icon tile at the top of a decision dialog. */
export function DialogIcon({ tone }: { tone: DialogTone }) {
  const { tile, Icon } = tones[tone];
  return (
    <div className={cn("flex size-[52px] items-center justify-center rounded-2xl", tile)}>
      <Icon size={24} />
    </div>
  );
}

/** Vertical rhythm for the content of a decision dialog. */
export function DialogStack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5">{children}</div>;
}

export function DialogText({ children }: { children: ReactNode }) {
  return <p className="text-[16px] leading-6 text-ink-tertiary">{children}</p>;
}

/** Warning note inside a dialog. */
export function DialogNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-warning-subtle px-3.5 py-3 text-[14px] leading-5 text-warning-ink">
      <TriangleAlert size={16} className="mt-0.5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

/** Grey label/value summary box. */
export function DialogSummary({ rows }: { rows: { label: string; value: ReactNode; emphasis?: boolean }[] }) {
  return (
    <dl className="flex flex-col gap-3.5 rounded-2xl bg-surface-alt p-4 text-[14px] leading-5">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between gap-4">
          <dt className="text-ink-tertiary">{row.label}</dt>
          <dd className={row.emphasis ? "font-semibold text-warning-ink" : "font-medium text-ink"}>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
