import { api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import { shortDate } from "../action";
import type { Reservation, ReservationStatus } from "./types";

type ApiClaim = {
  id: string;
  publicId: string;
  title: string;
  supplierReference?: string;
  productType?: string;
  service?: { name: string } | null;
  startDate?: string;
  endDate?: string;
  amountEurMinor: number;
  status: string;
  createdAt: string;
  verifyBy?: string | null;
  daysLeft?: number | null;
  agent?: { name: string; agencyName: string | null; tier: string | null } | null;
  history?: { reservationsWithYou12m: number; rejectedBefore: number };
  calc?: { ratePct: number; miles: number; contributionEurMinor: number };
  proofOfPayment?: { amountMinor?: number; paidOn?: string; cardLast4?: string } | null;
};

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
export type ReservationPage = { rows: Reservation[]; page: PageInfo; counts: Record<ReservationTab, number> };

/** One page of reservations for a tab. The backend filters by `tab` and returns every tab's count in `meta.summary.tabs`. */
export async function listReservations(paging: PageParams, tab: ReservationTab): Promise<ReservationPage> {
  const { data, meta } = await api<ApiClaim[]>("/supplier/booking-claims", { query: { tab, ...paging } });
  const tabs = ((meta?.summary as { tabs?: Record<string, number> } | undefined)?.tabs ?? {}) as Record<string, number>;
  return {
    rows: data.map(toReservation),
    page: pageInfo(meta, paging, data.length),
    counts: { awaiting: tabs.awaiting ?? 0, confirmed: tabs.confirmed ?? 0, rejected: tabs.rejected ?? 0, cancelled: tabs.cancelled ?? 0 },
  };
}

export async function getReservation(id: string): Promise<Reservation | null> {
  const { data } = await api<ApiClaim[]>("/supplier/booking-claims", { query: { tab: "all", searchTerm: id, limit: 20 } });
  const hit = data.find((c) => c.publicId === id || c.id === id);
  if (!hit) return null;
  const detail = await api<ApiClaim>(`/supplier/booking-claims/${hit.id}`);
  return toReservation(detail.data);
}
