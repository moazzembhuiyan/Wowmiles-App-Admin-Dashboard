import type { ProviderAgreement, ProviderSettlementLine, ProviderSettlements } from "@/redux/api/provider/settlementsApi";
import { shortDate } from "@/app/provider/_components/action";
import type { AgreementData, TermGroup } from "./data/agreement";
import type { SettlementLine, SettlementRun, SettlementStat } from "./data/settlements";

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const euro = (minor: number) => `€${(minor / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export function toSettlements(data: ProviderSettlements): { runs: SettlementRun[]; stats: SettlementStat[] } {
  const runs = data.months.map((m): SettlementRun => {
    const [year, month] = m.month.split("-").map(Number);
    return {
      id: m.runId,
      key: m.month,
      period: monthName.format(new Date(Date.UTC(year, month - 1, 1))),
      year,
      month,
      reference: m.runId,
      experiences: m.count,
      gross: m.grossMinor / 100,
      commission: m.commissionMinor / 100,
      due: m.dueMinor / 100,
      pending: m.pendingCount,
      disputed: m.disputedCount,
      estimated: m.estimated,
      status: m.status === "open" ? "Open" : "Closed",
    };
  });
  const closedDue = data.months.filter((m) => m.status === "closed").reduce((sum, m) => sum + m.dueMinor, 0);
  const stats: SettlementStat[] = [
    { label: "Due to you", value: euro(data.next?.estimatedDueMinor ?? 0), sub: "Estimate for the open month" },
    { label: "Closed runs", value: euro(closedDue), sub: `Across ${data.months.filter((m) => m.status === "closed").length} runs` },
    { label: "Experiences fulfilled", value: String(data.totals.count), sub: "In the runs shown" },
    {
      label: "Average value",
      value: data.totals.count ? euro(Math.round(data.totals.dueMinor / data.totals.count)) : "€0",
      sub: "Per experience",
    },
  ];
  return { runs, stats };
}

export const toSettlementLines = (data: ProviderSettlementLine[]): SettlementLine[] =>
  data.map((l) => ({ id: l.redemptionId, publicId: l.publicId, title: l.reward.title, due: l.dueMinor / 100 }));

export function toAgreement(a: ProviderAgreement): AgreementData {
  const terms: TermGroup = {
    title: "Your terms",
    subtitle: "Agreed with Beverly. Only they can change these",
    rows: [
      { label: "Model", sub: "No annual fee", value: "Commission agreement" },
      { label: "Beverly commission", sub: "On the settlement base of each fulfilled experience", value: `${a.commissionPct}%` },
      {
        label: "Commission base",
        sub: "Not the miles price",
        value: a.settlementBase === "settle_rate" ? "Your settlement rate" : "Reward cash value",
      },
      { label: "Settlement", sub: "Run at the end of each month", value: "Monthly" },
      { label: "Payment terms", sub: "From the settlement date", value: `${a.paymentTermsDays} days` },
    ],
  };
  const cancellations: TermGroup = {
    title: "Cancellations",
    subtitle: "What the agent is refunded, by notice given",
    rows: [...a.cancellationMatrix]
      .sort((x, y) => y.minHoursBefore - x.minHoursBefore)
      .map((r) => ({
        label: r.minHoursBefore > 0 ? `Cancelled ${r.minHoursBefore}+ hours before` : "Cancelled later than that",
        sub: r.refundPct === 100 ? "Miles go back, nothing settles" : r.refundPct === 0 ? "You keep the full settlement" : "Partly refunded",
        value: `${r.refundPct}% refunded`,
      })),
  };
  return {
    version: a.version,
    documentUrl: a.documentUrl ?? "",
    termGroups: a.cancellationMatrix.length ? [terms, cancellations] : [terms],
    contractGroup: {
      title: "Contract",
      rows: [
        { label: "Starts", sub: "Terms snapshot on every order", value: shortDate(a.startsAt) },
        { label: "Version", sub: "Active", value: `v${a.version}` },
        { label: "Renews", sub: a.autoRenew ? "Automatically" : "Manually", value: shortDate(a.renewsAt) },
      ],
    },
  };
}
