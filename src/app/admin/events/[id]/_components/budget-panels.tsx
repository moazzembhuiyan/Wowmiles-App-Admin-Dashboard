import { CheckCircle2 } from "lucide-react";
import { Card, Eyebrow } from "@/components/ui";
import { euro } from "@/app/admin/events/_components/format";

type SponsorBudgetProps = {
  sponsor: string;
  budget: number;
  charged: number;
  milesAwarded: number;
  awardsMade: number;
  totalAgents: number;
};

export function SponsorBudget({ sponsor, budget, charged, milesAwarded, awardsMade, totalAgents }: SponsorBudgetProps) {
  const left = budget - charged;
  const pct = budget > 0 ? Math.min(100, Math.round((charged / budget) * 100)) : 0;
  const stats = [
    [`Charged to ${sponsor}`, euro(charged)],
    ["Miles awarded", milesAwarded.toLocaleString("en-GB")],
    ["Awards made", `${awardsMade} of ${totalAgents}`],
  ];

  return (
    <Card className="p-5">
      <Eyebrow>Sponsor budget</Eyebrow>
      <p className="mt-4 flex flex-wrap items-baseline gap-2">
        <span className={`text-[32px] font-bold leading-10 tracking-[-0.64px] ${left < 0 ? "text-error-ink" : "text-ink"}`}>
          {left < 0 ? "−" : ""}€{Math.abs(left).toLocaleString("en-GB")}
        </span>
        <span className="text-[16px] text-ink-tertiary">left of {euro(budget)}</span>
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-alt">
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <dl className="mt-4 flex flex-col gap-3 text-[16px]">
        {stats.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-ink-tertiary">{k}</dt>
            <dd className="font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function AwardRules({ sponsor, award }: { sponsor: string; award: string }) {
  const rules = [
    [award, "Set per award within the event range"],
    ["One award per agent", "A second award is blocked, not added"],
    ["Charged on award", `${sponsor} owes €0.10 per mile`],
  ];

  return (
    <Card className="p-5">
      <Eyebrow>Award rules</Eyebrow>
      <ul className="mt-4 flex flex-col gap-4">
        {rules.map(([title, sub]) => (
          <li key={title} className="flex gap-3">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" />
            <div>
              <p className="text-[16px] font-medium leading-5 text-ink">{title}</p>
              <p className="mt-0.5 text-[14px] leading-5 text-ink-tertiary">{sub}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
