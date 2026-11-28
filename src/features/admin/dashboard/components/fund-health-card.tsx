import { Card, Eyebrow } from "@/components/ui";
import type { FundHealthRow } from "@/features/admin/dashboard/types";
import { cn } from "@/lib/cn";

const valueTone: Record<NonNullable<FundHealthRow["tone"]>, string> = {
  negative: "text-error-ink",
  positive: "text-success-ink",
};

export function FundHealthCard({ rows }: { rows: FundHealthRow[] }) {
  return (
    <Card className="flex flex-col gap-3.5 p-5">
      <Eyebrow>Fund health</Eyebrow>
      {rows.map(({ label, value, tone }) => (
        <div key={label} className="flex items-center justify-between gap-3">
          <span className="text-[14px] leading-5 text-ink-tertiary">{label}</span>
          <span
            className={cn(
              "shrink-0 text-[16px] font-semibold leading-6 tracking-[-0.032px]",
              tone ? valueTone[tone] : "text-ink",
            )}
          >
            {value}
          </span>
        </div>
      ))}
    </Card>
  );
}
