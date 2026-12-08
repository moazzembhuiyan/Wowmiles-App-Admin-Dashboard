import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { ApiResponse } from "@/redux/api/baseApi";
import type { ApiSupplierRedemption, SupplierRedemptionSummary } from "@/redux/api/vendor/redemptionsApi";
import { shortDate } from "../../_shared/action";
import type { RedemptionStatus, RedemptionSummary, SupplierRedemption } from "./types";

const STATUS: Record<string, RedemptionStatus> = {
  awaiting_provider: "Awaiting provider",
  confirmed: "Confirmed",
  fulfilled: "Fulfilled",
  used: "Fulfilled",
  refunded: "Refunded",
};
const TIER = { platinum: "Platinum", gold: "Gold", silver: "Silver" } as const;

/** Redemptions for this supplier, every status, with the backend's totals. */
export function toRedemptionPage(
  res: ApiResponse<ApiSupplierRedemption[]>,
  paging: PageParams,
): { rows: SupplierRedemption[]; summary: RedemptionSummary; page: PageInfo } {
  const { data, meta } = res;
  const s = (meta?.summary ?? {}) as SupplierRedemptionSummary;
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
