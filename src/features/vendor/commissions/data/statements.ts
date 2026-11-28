import { allocate } from "./numbers";

export type StatementStatus = "running" | "due" | "paid" | "query";

export const STATUS_LABEL: Record<StatementStatus, string> = {
  running: "In progress",
  due: "Issued",
  paid: "Paid",
  query: "Query open",
};

export type Adjustment = { label: string; sub: string; amount: number };

export type Statement = {
  id: string;
  reference: string;
  /** "October 2026" */
  period: string;
  /** "1–31 Oct 2026" */
  range: string;
  sales: number;
  commission: number;
  miles: number;
  reservations: number;
  dueDate: string;
  issued: string;
  status: StatementStatus;
  adjustments: Adjustment[];
};

export type ServiceLine = { name: string; reservations: number; sales: number; commission: number };

export const COMMISSION_RATE = 0.005;
export const PAYMENT_TERMS = "14 days";
const AVG_COMMISSION_PER_AGENCY = 70;

/** The backend has no per-service breakdown yet, so each statement is split by this fixed sample share. */
const SERVICES = [
  { name: "Economy Saver", reservations: 142, sales: 284600 },
  { name: "Economy Flex", reservations: 88, sales: 176200 },
  { name: "Business Saver", reservations: 54, sales: 148900 },
  { name: "First Class", reservations: 11, sales: 26400 },
];

export const statementYears = (list: Statement[]) => [
  "All periods",
  ...Array.from(new Set(list.map((x) => x.period.slice(-4)))),
];

/** Approximate number of agencies that were issued miles from this statement. */
export const agenciesIssued = (s: Statement) => Math.round(s.commission / AVG_COMMISSION_PER_AGENCY);

export function serviceLines(s: Statement): ServiceLine[] {
  const reservations = allocate(s.reservations, SERVICES.map((x) => x.reservations));
  const sales = allocate(s.sales, SERVICES.map((x) => x.sales));
  const commission = allocate(s.commission, SERVICES.map((x) => x.sales));
  return SERVICES.map((x, i) => ({ name: x.name, reservations: reservations[i], sales: sales[i], commission: commission[i] }));
}
