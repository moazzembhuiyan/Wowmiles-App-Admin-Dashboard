import { api } from "@/lib/api";
import { shortDate } from "../action";

export type WaitingItem = { id: string; claimId: string; title: string; agency: string; since: string; value: number; miles: number };

export type Dashboard = {
  partner: { name: string; status: string; ratePct: number } | null;
  waiting: { count: number; items: WaitingItem[] };
  month: string;
  trackedSales: number;
  salesChangePct: number | null;
  commission: number;
  milesIssued: number;
  milesValue: number;
  campaign: { title: string; spent: number | null; budget: number | null; usedPct: number | null; endsOn: string } | null;
};

type ApiDashboard = {
  month: string;
  partner: { name: string; status: string; ratePct: number } | null;
  toConfirm: {
    count: number;
    items: { id: string; publicId: string; title: string; amountEurMinor: number; miles: number; agent: { agencyName: string | null }; awaitingSince: string }[];
  };
  trackedSales: { amountEurMinor: number; changePct: number | null };
  contribution: { eurMinor: number };
  milesIssued: { miles: number; valueEurMinor: number };
  activeCampaign: { title: string; endsAt: string; budgetEurMinor: number | null; spentEurMinor: number | null; usedPct: number | null } | null;
};

export async function getDashboard(): Promise<Dashboard> {
  const { data: d } = await api<ApiDashboard>("/supplier/dashboard");
  return {
    partner: d.partner,
    month: d.month,
    waiting: {
      count: d.toConfirm.count,
      items: d.toConfirm.items.map((i) => ({
        id: i.publicId,
        claimId: i.id,
        title: i.title,
        agency: i.agent.agencyName ?? "Unknown agency",
        since: shortDate(i.awaitingSince),
        value: i.amountEurMinor / 100,
        miles: i.miles,
      })),
    },
    trackedSales: d.trackedSales.amountEurMinor / 100,
    salesChangePct: d.trackedSales.changePct,
    commission: d.contribution.eurMinor / 100,
    milesIssued: d.milesIssued.miles,
    milesValue: d.milesIssued.valueEurMinor / 100,
    campaign: d.activeCampaign && {
      title: d.activeCampaign.title,
      spent: d.activeCampaign.spentEurMinor == null ? null : d.activeCampaign.spentEurMinor / 100,
      budget: d.activeCampaign.budgetEurMinor == null ? null : d.activeCampaign.budgetEurMinor / 100,
      usedPct: d.activeCampaign.usedPct,
      endsOn: shortDate(d.activeCampaign.endsAt),
    },
  };
}

export type PartnerHeader = { title: string; subtitle: string };

/** Name, category and rate for the page header, from the supplier's own partner profile. */
export async function getPartnerHeader(): Promise<PartnerHeader> {
  try {
    const { data: p } = await api<{ name: string; ratePct?: number; status?: string; categories?: { name: string }[]; serviceTypeLabel?: string }>("/partners/me");
    const category = p.categories?.map((c) => c.name).join(", ") || p.serviceTypeLabel || "Partner";
    return {
      title: p.name,
      subtitle: `${category} · ${p.ratePct ?? 0}% commission · ${p.status === "active" ? "contract active" : (p.status ?? "pending")}`,
    };
  } catch {
    return { title: "Partner", subtitle: "Your partner dashboard" };
  }
}
