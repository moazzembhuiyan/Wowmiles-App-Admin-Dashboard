import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { ApiResponse } from "@/redux/api/baseApi";
import type { ApiNetworkAgency, ApiNetworkAgencyDetail } from "@/redux/api/vendor/networkApi";
import { shortDate } from "../../_shared/action";
import type { Agency, AgencyActivity, AgencyFull } from "./types";

const ACTIVITY: Record<string, AgencyActivity> = { selling: "Active", lapsed: "Lapsed", never_sold: "Never sold" };
const cap = (s: string | null | undefined) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "Silver");

const toAgency = (a: ApiNetworkAgency): Agency => ({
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

export function toAgencyPage(res: ApiResponse<ApiNetworkAgency[]>, paging: PageParams): { rows: Agency[]; page: PageInfo } {
  return { rows: res.data.map(toAgency), page: pageInfo(res.meta, paging, res.data.length) };
}

export function toAgencyFull(d: ApiNetworkAgencyDetail): AgencyFull {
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
    recent: d.recentClaims.map((c) => ({
      id: c.publicId,
      title: c.title,
      date: shortDate(c.createdAt),
      state: c.status.replace(/_/g, " "),
      value: c.amountEurMinor / 100,
    })),
  };
}
