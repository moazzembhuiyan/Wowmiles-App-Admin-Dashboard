import { api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import { shortDate } from "../action";
import type { RedemptionStatus, RedemptionSummary, SupplierRedemption } from "./types";

type ApiRedemption = {
  publicId: string;
  status: string;
  createdAt: string;
  reward: { title: string };
  agent: { name: string; agencyName: string | null; tier: string | null };
  totalMiles: number;
  fundedMiles: number;
  fundedValueEurMinor: number;
};

const STATUS: Record<string, RedemptionStatus> = {
  awaiting_provider: "Awaiting provider",
  confirmed: "Confirmed",
  fulfilled: "Fulfilled",
  used: "Fulfilled",
  refunded: "Refunded",
};
const TIER = { platinum: "Platinum", gold: "Gold", silver: "Silver" } as const;

/** Redemptions for this supplier, every status, with the backend's totals. */
export async function listRedemptions(paging: PageParams): Promise<{ rows: SupplierRedemption[]; summary: RedemptionSummary; page: PageInfo }> {
  const { data, meta } = await api<ApiRedemption[]>("/supplier/redemptions", { query: { ...paging } });
  const s = (meta?.summary ?? {}) as { redemptions?: number; fundedMiles?: number; fundedValueEurMinor?: number; refundedMiles?: number };
  return {
    page: pageInfo(meta, paging, data.length),
    rows: data.map((r) => ({
      id: r.publicId,
      date: shortDate(r.createdAt).replace(/ \d{4}$/, ""),
      reward: r.reward.title,
      agent: r.agent.name,
      agency: r.agent.agencyName ?? "Unknown agency",
      tier: TIER[(r.agent.tier ?? "silver") as keyof typeof TIER] ?? "Silver",
      totalMiles: r.totalMiles,
      fundedMiles: r.fundedMiles,
      fundedEur: r.fundedValueEurMinor / 100,
      status: STATUS[r.status] ?? "Other",
    })),
    summary: {
      redemptions: s.redemptions ?? data.length,
      fundedMiles: s.fundedMiles ?? 0,
      fundedEur: (s.fundedValueEurMinor ?? 0) / 100,
      refundedMiles: s.refundedMiles ?? 0,
    },
  };
}
