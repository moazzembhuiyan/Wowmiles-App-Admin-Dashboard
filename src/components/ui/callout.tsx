import { CircleCheck, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type CalloutTone = "info" | "warning" | "success" | "error" | "brand" | "neutral";

const tones: Record<CalloutTone, { box: string; head: string; body: string; icon: LucideIcon }> = {
  info: { box: "border-transparent bg-info-subtle", head: "text-info-ink", body: "text-ink-tertiary", icon: Info },
  warning: { box: "border-transparent bg-warning-subtle", head: "text-warning-ink", body: "text-warning-ink", icon: TriangleAlert },
  success: { box: "border-transparent bg-success-subtle", head: "text-success-ink", body: "text-ink-tertiary", icon: CircleCheck },
  error: { box: "border-transparent bg-error-subtle", head: "text-error-ink", body: "text-error-ink", icon: TriangleAlert },
  brand: { box: "border-transparent bg-brand-subtle", head: "text-brand", body: "text-ink-tertiary", icon: Info },
  neutral: { box: "border-hairline bg-surface", head: "text-ink-tertiary", body: "text-ink-tertiary", icon: Info },
};

/** Tinted note card with an uppercase heading. */
export function Callout({
  tone = "info",
  title,
  icon,
  children,
}: {
  tone?: CalloutTone;
  title: string;
  /** Overrides the tone's default icon. */
  icon?: LucideIcon;
  children: ReactNode;
}) {
  const t = tones[tone];
  const Icon = icon ?? t.icon;
  return (
    <aside className={cn("rounded-[18px] border p-5", t.box)}>
      <p className={cn("flex items-center gap-2 text-[11px] font-bold uppercase leading-[14px] tracking-[0.99px]", t.head)}>
        <Icon size={15} className="shrink-0" />
        {title}
      </p>
      <div className={cn("mt-2.5 text-[14px] leading-5", t.body)}>{children}</div>
    </aside>
  );
}
