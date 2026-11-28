import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "./card";
import { Eyebrow } from "./eyebrow";

export function StatCard({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: "default" | "warning";
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-2 p-5">
      <Eyebrow>{label}</Eyebrow>
      <p
        className={cn(
          "text-[32px] font-bold leading-10 tracking-[-0.8px]",
          tone === "warning" ? "text-warning-ink" : "text-ink",
        )}
      >
        {value}
      </p>
      {sub && <p className="text-[14px] leading-5 text-ink-tertiary">{sub}</p>}
    </Card>
  );
}
