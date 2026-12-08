import type { SupplierDashboard } from "@/redux/api/vendor/dashboardApi";
import type { ApiPartner } from "@/redux/api/vendor/partnerApi";
import { shortDate } from "../_shared/action";

/** OLD `features/vendor/dashboard/api.ts` mapping, applied to the RTK Query data. */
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

export function toDashboard(d: SupplierDashboard): Dashboard {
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

/** Name, category and rate for the page header; a fallback when the partner profile did not load. */
export function toPartnerHeader(p: ApiPartner | undefined): PartnerHeader {
  if (!p) return { title: "Partner", subtitle: "Your partner dashboard" };
  const category = p.categories?.map((c) => c.name).join(", ") || p.serviceTypeLabel || "Partner";
  return {
    title: p.name,
    subtitle: `${category} · ${p.ratePct ?? 0}% commission · ${p.status === "active" ? "contract active" : (p.status ?? "pending")}`,
  };
}

/** Whole euros, e.g. 1250 -> "€1,250" (OLD `reservations/types.ts`). */
export const eur = (n: number) => `€${n.toLocaleString("en", { maximumFractionDigits: 0 })}`;
