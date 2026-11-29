import { api } from "@/lib/api";
import { redeemedOfEarned } from "../redeemed-share";
import type { ReportRow, ReportsData } from "./types";

const n = (v: number) => Math.round(v).toLocaleString("en-GB");
const eur = (minor: number) => `€${Math.round(minor / 100).toLocaleString("en-GB")}`;
const compact = (v: number) =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M` : v >= 10_000 ? `${(v / 1000).toFixed(1).replace(/\.0$/, "")}k` : n(v);
const monthName = (ym: string) =>
  new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

type Agencies = {
  totals: { agencies: number; newAgencies: number; activeAgencies: number; agents: number; newAgents: number; verifiedAgents: number };
  top: { agencyName: string; agents: number; approvedBookings: number; bookingAmountEurMinor: number; milesEarned: number }[];
};
type Vendors = {
  totals: { suppliers: number; activeSuppliers: number; approvedClaims: number; bookingAmountEurMinor: number; milesIssued: number; avgResponseDays: number; overdueNow: number };
  top: { name: string; approvedClaims: number; bookingAmountEurMinor: number; milesIssued: number; avgResponseDays: number; overdueNow: number }[];
};
type Loyalty = {
  totals: { issued: number; redeemed: number; reversed: number; adjustedIn: number; adjustedOut: number; redeemedPct: number; issuedEurMinor: number; redeemedEurMinor: number };
  outstanding: { miles: number; eurMinor: number };
  byMonth: { month: string; issued: number; redeemed: number; reversed: number; adjustedIn: number; adjustedOut: number; net: number }[];
};
type Engagement = {
  totals: { activeAgents: number; claimsSubmitted: number; coursesCompleted: number; eventsAttended: number; posts: number; redemptions: number; supportTickets: number };
  byMonth: { month: string; activeAgents: number; claimsSubmitted: number; coursesCompleted: number; eventsAttended: number; redemptions: number; supportTickets: number }[];
};

export async function getReports(): Promise<ReportsData> {
  const get = <T,>(name: string) => api<T>(`/admin/analytics/${name}`).then((r) => r.data);
  const [a, v, l, e] = await Promise.all([get<Agencies>("agencies"), get<Vendors>("vendors"), get<Loyalty>("loyalty"), get<Engagement>("engagement")]);

  const topAmount = a.top.reduce((s, r) => s + r.bookingAmountEurMinor, 0) || 1;
  const agencyRows: ReportRow[] = a.top.map((r) => ({
    agency: r.agencyName,
    consultants: n(r.agents),
    bookings: n(r.approvedBookings),
    value: eur(r.bookingAmountEurMinor),
    miles: n(r.milesEarned),
    share: `${Math.round((r.bookingAmountEurMinor / topAmount) * 100)}%`,
  }));
  const vendorRows: ReportRow[] = v.top.map((r) => ({
    vendor: r.name,
    bookings: n(r.approvedClaims),
    value: eur(r.bookingAmountEurMinor),
    miles: n(r.milesIssued),
    response: `${r.avgResponseDays.toFixed(1)} days`,
    overdue: n(r.overdueNow),
  }));
  const signed = (x: number) => `${x >= 0 ? "+" : "−"}${n(Math.abs(x))}`;
  const loyaltyRows: ReportRow[] = [...l.byMonth].reverse().map((r) => ({
    month: monthName(r.month),
    issued: n(r.issued),
    redeemed: n(r.redeemed),
    reversed: n(r.reversed),
    adjusted: signed(r.adjustedIn - r.adjustedOut),
    net: signed(r.net),
  }));
  const engagementRows: ReportRow[] = [...e.byMonth].reverse().map((r) => ({
    month: monthName(r.month),
    active: n(r.activeAgents),
    claims: n(r.claimsSubmitted),
    courses: n(r.coursesCompleted),
    events: n(r.eventsAttended),
    redemptions: n(r.redemptions),
    tickets: n(r.supportTickets),
  }));

  return {
    kpis: {
      Agencies: [
        { label: "Active agencies", value: n(a.totals.activeAgencies), note: `of ${n(a.totals.agencies)} agencies` },
        { label: "New agencies", value: n(a.totals.newAgencies), note: "verified in the period" },
        { label: "Consultants", value: n(a.totals.agents), note: `${n(a.totals.verifiedAgents)} verified` },
        { label: "New consultants", value: n(a.totals.newAgents), note: "joined in the period" },
      ],
      Vendors: [
        { label: "Vendors with bookings", value: n(v.totals.activeSuppliers), note: `of ${n(v.totals.suppliers)} active vendors` },
        { label: "Approved bookings", value: n(v.totals.approvedClaims), note: `${n(v.totals.overdueNow)} overdue now` },
        { label: "Tracked value", value: eur(v.totals.bookingAmountEurMinor), note: "Approved bookings" },
        { label: "Miles issued", value: compact(v.totals.milesIssued), note: `${v.totals.avgResponseDays.toFixed(1)} days average response` },
      ],
      Loyalty: [
        { label: "Issued", value: compact(l.totals.issued), note: `Worth ${eur(l.totals.issuedEurMinor)}` },
        { label: "Redeemed", value: compact(l.totals.redeemed), note: redeemedOfEarned(l.totals.redeemedPct) },
        { label: "Outstanding", value: compact(l.outstanding.miles), note: `${eur(l.outstanding.eurMinor)} liability` },
        { label: "Reversed", value: compact(l.totals.reversed), note: "Taken back from agents" },
      ],
      Engagement: [
        { label: "Active agents", value: n(e.totals.activeAgents), note: "With activity in the period" },
        { label: "Claims submitted", value: n(e.totals.claimsSubmitted), note: `${n(e.totals.redemptions)} redemptions` },
        { label: "Courses completed", value: n(e.totals.coursesCompleted), note: "Across all courses" },
        { label: "Events attended", value: n(e.totals.eventsAttended), note: `${n(e.totals.supportTickets)} support tickets` },
      ],
    },
    tables: {
      Agencies: {
        noun: "agencies",
        total: a.top.length,
        rows: agencyRows,
        columns: [
          { key: "agency", label: "Agency", primary: true },
          { key: "consultants", label: "Consultants" },
          { key: "bookings", label: "Bookings" },
          { key: "value", label: "Tracked value" },
          { key: "miles", label: "Miles earned", strong: true },
          { key: "share", label: "Share" },
        ],
      },
      Vendors: {
        noun: "vendors",
        total: v.top.length,
        rows: vendorRows,
        columns: [
          { key: "vendor", label: "Vendor", primary: true },
          { key: "bookings", label: "Bookings" },
          { key: "value", label: "Tracked value" },
          { key: "miles", label: "Miles issued", strong: true },
          { key: "response", label: "Avg response" },
          { key: "overdue", label: "Overdue now" },
        ],
      },
      Loyalty: {
        noun: "months",
        total: loyaltyRows.length,
        rows: loyaltyRows,
        columns: [
          { key: "month", label: "Month", primary: true },
          { key: "issued", label: "Issued" },
          { key: "redeemed", label: "Redeemed" },
          { key: "reversed", label: "Reversed" },
          { key: "adjusted", label: "Adjusted" },
          { key: "net", label: "Net", strong: true },
        ],
      },
      Engagement: {
        noun: "months",
        total: engagementRows.length,
        rows: engagementRows,
        columns: [
          { key: "month", label: "Month", primary: true },
          { key: "active", label: "Active agents" },
          { key: "claims", label: "Claims" },
          { key: "courses", label: "Courses completed" },
          { key: "events", label: "Events attended" },
          { key: "redemptions", label: "Redemptions", strong: true },
          { key: "tickets", label: "Support tickets" },
        ],
      },
    },
  };
}
