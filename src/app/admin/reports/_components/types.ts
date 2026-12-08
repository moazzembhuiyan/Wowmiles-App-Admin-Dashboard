import type { ReportSlug } from "@/redux/api/reportsApi";

export type ReportTab = "Agencies" | "Vendors" | "Loyalty" | "Engagement";

export const reportTabs: ReportTab[] = ["Agencies", "Vendors", "Loyalty", "Engagement"];

export const reportSubtitles: Record<ReportTab, string> = {
  Agencies: "How agencies and consultants are performing",
  Vendors: "Where the bookings and the miles come from",
  Loyalty: "Miles issued against miles redeemed",
  Engagement: "Claims, academy, events and support by month",
};

/** Backend report name for each tab, used by the CSV export route. */
export const reportSlug: Record<ReportTab, ReportSlug> = {
  Agencies: "agencies",
  Vendors: "vendors",
  Loyalty: "loyalty",
  Engagement: "engagement",
};

export type Kpi = { label: string; value: string; note: string };

export type ReportColumn = { key: string; label: string; strong?: boolean; primary?: boolean };
export type ReportRow = Record<string, string>;

export type ReportTable = {
  columns: ReportColumn[];
  rows: ReportRow[];
  total: number;
  noun: string;
  /** key of the sub-label shown under the primary cell, if any */
  subKey?: string;
};

export type ReportsData = {
  kpis: Record<ReportTab, Kpi[]>;
  tables: Record<ReportTab, ReportTable>;
};
