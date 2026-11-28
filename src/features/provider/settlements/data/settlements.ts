export type SettlementStatus = "Open" | "Paid";

export type SettlementRun = {
  id: string;
  /** Month name and year, e.g. "November 2026". */
  period: string;
  /** Month number 1-12, used for the quarter filter. */
  month: number;
  /** Shown under the period: closing date while open, otherwise the statement reference. */
  reference: string;
  experiences: number;
  /** Euro amounts, whole numbers. */
  gross: number;
  commission: number;
  status: SettlementStatus;
  /** Open runs show when they close, paid runs when the money landed. */
  dateLabel: string;
};

export const COMMISSION_RATE = "11%";

export const settlementStats = [
  { label: "Due to you", value: "€2,480", sub: "Paid 30 Nov 2026" },
  { label: "Paid this year", value: "€17,090", sub: "Across 8 runs" },
  { label: "Experiences fulfilled", value: "110", sub: "Last 12 months" },
  { label: "Average value", value: "€178", sub: "Per experience" },
] as const;

export const quarterOptions = ["All periods", "Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026"];

export const quarterOf = (month: number) => `Q${Math.ceil(month / 3)} 2026`;

export const settlementRuns: SettlementRun[] = [
  { id: "set-2026-11", period: "November 2026", month: 11, reference: "Closes 30 Nov", experiences: 14, gross: 2780, commission: 300, status: "Open", dateLabel: "Closes 30 Nov 2026" },
  { id: "set-2026-10", period: "October 2026", month: 10, reference: "SET-2026-10", experiences: 21, gross: 3940, commission: 430, status: "Paid", dateLabel: "Paid 30 Oct 2026" },
  { id: "set-2026-09", period: "September 2026", month: 9, reference: "SET-2026-09", experiences: 18, gross: 3120, commission: 340, status: "Paid", dateLabel: "Paid 30 Sep 2026" },
  { id: "set-2026-08", period: "August 2026", month: 8, reference: "SET-2026-08", experiences: 26, gross: 4610, commission: 500, status: "Paid", dateLabel: "Paid 31 Aug 2026" },
  { id: "set-2026-07", period: "July 2026", month: 7, reference: "SET-2026-07", experiences: 19, gross: 3280, commission: 360, status: "Paid", dateLabel: "Paid 31 Jul 2026" },
  { id: "set-2026-06", period: "June 2026", month: 6, reference: "SET-2026-06", experiences: 12, gross: 2140, commission: 230, status: "Paid", dateLabel: "Paid 30 Jun 2026" },
  { id: "set-2026-05", period: "May 2026", month: 5, reference: "SET-2026-05", experiences: 8, gross: 1480, commission: 160, status: "Paid", dateLabel: "Paid 31 May 2026" },
  { id: "set-2026-04", period: "April 2026", month: 4, reference: "SET-2026-04", experiences: 6, gross: 1120, commission: 120, status: "Paid", dateLabel: "Paid 30 Apr 2026" },
  { id: "set-2026-03", period: "March 2026", month: 3, reference: "SET-2026-03", experiences: 4, gross: 860, commission: 90, status: "Paid", dateLabel: "Paid 31 Mar 2026" },
];

const euro = (value: number) => `€${value.toLocaleString("en-US")}`;

export const formatGross = euro;
export const formatCommission = (value: number) => `−${euro(value)}`;
export const formatNet = (run: Pick<SettlementRun, "gross" | "commission">) => euro(run.gross - run.commission);
