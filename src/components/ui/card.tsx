import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("overflow-hidden rounded-[18px] border border-hairline bg-surface shadow-card", className)}>
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-[18px]">
      <div className="min-w-0">
        <h2 className="text-[18px] font-semibold leading-[26px] tracking-[-0.108px] text-ink">{title}</h2>
        {subtitle && <p className="text-[14px] leading-5 text-ink-tertiary">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Padded card with a 20px title: form sections and detail panels. */
export function Panel({
  title,
  subtitle,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Card className={cn("p-5", className)}>
      <h2 className="text-[20px] font-semibold leading-7 tracking-[-0.2px] text-ink">{title}</h2>
      {subtitle && <p className="mt-0.5 text-[14px] leading-5 text-ink-tertiary">{subtitle}</p>}
      <div className={cn("mt-4", bodyClassName)}>{children}</div>
    </Card>
  );
}
