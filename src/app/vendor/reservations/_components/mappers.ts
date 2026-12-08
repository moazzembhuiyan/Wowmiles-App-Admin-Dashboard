import type { PageInfo, PageParams } from "@/lib/paging";
import { pageInfo } from "@/lib/paging";
import type { ApiResponse } from "@/redux/api/baseApi";
import type { ApiClaim } from "@/redux/api/vendor/reservationsApi";
import { shortDate } from "../../_shared/action";
import type { Reservation, ReservationStatus } from "./types";

const STATUS: Record<string, ReservationStatus> = {
  received: "Awaiting you",
  under_review: "With Beverly",
  escalated: "With Beverly",
  needs_information: "With Beverly",
  duplicate: "With Beverly",
  approved: "Confirmed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const TIER = { platinum: "Platinum", gold: "Gold", silver: "Silver" } as const;

export function toReservation(c: ApiClaim): Reservation {
  const proof = c.proofOfPayment;
  return {
    id: c.publicId,
    claimId: c.id,
    flight: c.title,
    registered: shortDate(c.createdAt).replace(/ \d{4}$/, ""),
    agency: c.agent?.agencyName ?? "Unknown agency",
    agent: c.agent?.name ?? "Agent",
    tier: TIER[(c.agent?.tier ?? "silver") as keyof typeof TIER] ?? "Silver",
    service: c.service?.name ?? (c.productType || "General"),
    value: c.amountEurMinor / 100,
    status: STATUS[c.status] ?? "With Beverly",
    agencyReservations: c.history?.reservationsWithYou12m ?? 0,
    rejectedBefore: c.history?.rejectedBefore ?? 0,
    miles: c.calc?.miles ?? 0,
    commission: (c.calc?.contributionEurMinor ?? 0) / 100,
    ratePct: c.calc?.ratePct ?? 0,
    ref: c.supplierReference ?? "",
    travel: shortDate(c.startDate),
    verifyBy: shortDate(c.verifyBy),
    daysLeft: c.daysLeft ?? null,
    proof:
      proof && proof.amountMinor != null
        ? { amount: proof.amountMinor / 100, paidOn: shortDate(proof.paidOn), cardLast4: proof.cardLast4 ?? "" }
        : null,
  };
}

export type ReservationTab = "awaiting" | "confirmed" | "rejected" | "cancelled";
export const RESERVATION_TABS: readonly ReservationTab[] = ["awaiting", "confirmed", "rejected", "cancelled"];
export const isReservationTab = (v: string | undefined): v is ReservationTab => RESERVATION_TABS.some((t) => t === v);

export type ReservationPage = { rows: Reservation[]; page: PageInfo; counts: Record<ReservationTab, number> };

/** One page of reservations for a tab. The backend returns every tab's count in `meta.summary.tabs`. */
export function toReservationPage(res: ApiResponse<ApiClaim[]>, paging: PageParams): ReservationPage {
  const { data, meta } = res;
  const tabs = ((meta?.summary as { tabs?: Record<string, number> } | undefined)?.tabs ?? {}) as Record<string, number>;
  return {
    rows: data.map(toReservation),
    page: pageInfo(meta, paging, data.length),
    counts: { awaiting: tabs.awaiting ?? 0, confirmed: tabs.confirmed ?? 0, rejected: tabs.rejected ?? 0, cancelled: tabs.cancelled ?? 0 },
  };
}
