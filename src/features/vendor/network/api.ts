import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import { shortDate } from "../action";
import type { Agency, AgencyActivity, AgencyFull } from "./types";

const ACTIVITY: Record<string, AgencyActivity> = { selling: "Active", lapsed: "Lapsed", never_sold: "Never sold" };
const cap = (s: string | null | undefined) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "Silver");

type ApiAgency = {
  agencyKey: string;
  agencyName: string;
  country: string | null;
  agentsCount: number;
  bestTier: string | null;
  status: string;
  approvedClaims: number;
  bookingsEurMinor: number;
  milesIssued: number;
  lastBookingAt: string | null;
};

const toAgency = (a: ApiAgency): Agency => ({
  id: a.agencyKey,
  name: a.agencyName,
  country: a.country ?? "Unknown",
  tier: cap(a.bestTier),
  agents: a.agentsCount,
  reservations: a.approvedClaims,
  value: a.bookingsEurMinor / 100,
  milesIssued: a.milesIssued,
  lastBooking: a.lastBookingAt ? shortDate(a.lastBookingAt) : "Never",
  activity: ACTIVITY[a.status] ?? "Never sold",
});

export async function listAgencies(paging: PageParams): Promise<{ rows: Agency[]; page: PageInfo }> {
  const { data, meta } = await api<ApiAgency[]>("/supplier/network", { query: { ...paging } });
  return { rows: data.map(toAgency), page: pageInfo(meta, paging, data.length) };
}

type ApiAgencyDetail = ApiAgency & {
  totals: { claims: number; approvedClaims: number; rejectedClaims: number; bookingsEurMinor: number; milesIssued: number; contributionEurMinor: number };
  agents: { id: string; name: string; tier: string; approvedClaims: number; milesIssued: number }[];
  byMonth: { month: string; approvedClaims: number; bookingsEurMinor: number; milesIssued: number }[];
  recentClaims: { publicId: string; title: string; status: string; amountEurMinor: number; createdAt: string }[];
};

export async function getAgency(key: string): Promise<AgencyFull | null> {
  try {
    const { data: d } = await api<ApiAgencyDetail>(`/supplier/network/${encodeURIComponent(key)}`);
    return {
      ...toAgency({
        ...d,
        agentsCount: d.agents.length,
        approvedClaims: d.totals.approvedClaims,
        bookingsEurMinor: d.totals.bookingsEurMinor,
        milesIssued: d.totals.milesIssued,
        lastBookingAt: null,
      }),
      rejected: d.totals.rejectedClaims,
      commission: d.totals.contributionEurMinor / 100,
      agentRows: d.agents.map((a) => ({ id: a.id, name: a.name, tier: cap(a.tier), approved: a.approvedClaims, miles: a.milesIssued })),
      byMonth: d.byMonth.map((m) => ({ month: m.month, approved: m.approvedClaims, value: m.bookingsEurMinor / 100, miles: m.milesIssued })),
      recent: d.recentClaims.map((c) => ({ id: c.publicId, title: c.title, date: shortDate(c.createdAt), state: c.status.replace(/_/g, " "), value: c.amountEurMinor / 100 })),
    };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}
