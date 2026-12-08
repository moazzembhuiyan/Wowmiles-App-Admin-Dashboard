export type SettlementStatus = "Open" | "Closed";

export type SettlementRun = {
  id: string;
  /** Month name and year, e.g. "November 2026". */
  period: string;
  /** Month key, YYYY-MM, used to load the lines. */
  key: string;
  year: number;
  /** Month number 1-12, used for the quarter filter. */
  month: number;
  /** Run id, e.g. SET-2026-11. */
  reference: string;
  experiences: number;
  /** Euro amounts. */
  gross: number;
  commission: number;
  due: number;
  pending: number;
  disputed: number;
  estimated: boolean;
  status: SettlementStatus;
};

export type SettlementStat = { label: string; value: string; sub: string };

export type SettlementLine = { id: string; publicId: string; title: string; due: number };

export const ALL_PERIODS = "All periods";

export const quarterOf = (run: Pick<SettlementRun, "month" | "year">) => `Q${Math.ceil(run.month / 3)} ${run.year}`;

const euro = (value: number) => `€${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const formatMoney = euro;
export const formatGross = euro;
export const formatCommission = (value: number) => `−${euro(value)}`;
export const formatNet = (run: Pick<SettlementRun, "due">) => euro(run.due);
