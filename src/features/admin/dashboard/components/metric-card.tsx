import { Card, Eyebrow } from "@/components/ui";
import type { Metric } from "@/features/admin/dashboard/data/dashboard";
import { cn } from "@/lib/cn";

export function MetricCard({ label, value, detail, tone }: Metric) {
  const warning = tone === "warning" || tone === "danger";

  return (
    <Card className={cn("flex flex-col gap-2.5 p-5", warning && "border-warning")}>
      <Eyebrow className={cn("truncate", warning && "text-warning-ink")}>{label}</Eyebrow>
      <p className="text-[32px] font-extrabold leading-[42px] tracking-[-1.08px] text-ink sm:text-[36px]">{value}</p>
      <p className={cn("text-[14px] leading-5", warning ? "text-warning-ink" : "text-ink-tertiary")}>{detail}</p>
    </Card>
  );
}
