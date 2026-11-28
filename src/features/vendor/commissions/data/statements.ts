import { allocate } from "./numbers";

export type StatementStatus = "running" | "due" | "paid" | "query";

export const STATUS_LABEL: Record<StatementStatus, string> = {
  running: "In progress",
  due: "Due in 7 days",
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
const MILES_PER_EURO = 7.5;
const AVG_BOOKING_VALUE = 2019;
const AVG_COMMISSION_PER_AGENCY = 70;
const RUNNING_THROUGH_DAY = 8;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const short = (month: number) => MONTHS[month].slice(0, 3);

/** Each service's share of a statement, taken from the October 2026 breakdown. */
const SERVICES = [
  { name: "Economy Saver", reservations: 142, sales: 284600 },
  { name: "Economy Flex", reservations: 88, sales: 176200 },
  { name: "Business Saver", reservations: 54, sales: 148900 },
  { name: "First Class", reservations: 11, sales: 26400 },
];

const ADJUSTMENTS: Record<string, Adjustment[]> = {
  "CON-2026-10": [
    { label: "Cancelled booking WM-47210", sub: "Reversal · posted 4 Oct", amount: -18 },
    { label: "Duplicate booking WM-47455", sub: "Reversal · posted 19 Oct", amount: -24 },
  ],
};

type Seed = [year: number, month: number, sales: number, status: StatementStatus];

/** Most recent first. Month is zero-based. */
const SEEDS: Seed[] = [
  [2026, 10, 612400, "running"],
  [2026, 9, 642100, "due"],
  [2026, 8, 588300, "paid"],
  [2026, 7, 512900, "paid"],
  [2026, 6, 604200, "paid"],
  [2026, 5, 470800, "query"],
  [2026, 4, 455300, "paid"],
  [2026, 3, 431900, "paid"],
  [2026, 2, 418600, "paid"],
  [2026, 1, 389200, "paid"],
  [2026, 0, 402700, "paid"],
  [2025, 11, 396500, "paid"],
  [2025, 10, 372400, "paid"],
  [2025, 9, 351800, "paid"],
];

function build([year, month, sales, status]: Seed): Statement {
  const mm = String(month + 1).padStart(2, "0");
  const reference = `CON-${year}-${mm}`;
  const lastDay = status === "running" ? RUNNING_THROUGH_DAY : new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const nextMonth = (month + 1) % 12;
  const nextYear = month === 11 ? year + 1 : year;
  const commission = Math.floor(sales * COMMISSION_RATE);
  return {
    id: reference.toLowerCase(),
    reference,
    period: `${MONTHS[month]} ${year}`,
    range: `1–${lastDay} ${short(month)} ${year}`,
    sales,
    commission,
    miles: Math.floor(commission * MILES_PER_EURO),
    reservations: Math.round(sales / AVG_BOOKING_VALUE),
    dueDate: `15 ${short(nextMonth)} ${nextYear}`,
    issued: status === "running" ? "On close" : `1 ${short(nextMonth)} ${nextYear}`,
    status,
    adjustments: ADJUSTMENTS[reference] ?? [],
  };
}

export const statements: Statement[] = SEEDS.map(build);

export const findStatement = (id: string) => statements.find((s) => s.id === id);

export const statementYears = ["All periods", ...Array.from(new Set(SEEDS.map(([year]) => String(year))))];

/** Approximate number of agencies that were issued miles from this statement. */
export const agenciesIssued = (s: Statement) => Math.round(s.commission / AVG_COMMISSION_PER_AGENCY);

export function serviceLines(s: Statement): ServiceLine[] {
  const reservations = allocate(s.reservations, SERVICES.map((x) => x.reservations));
  const sales = allocate(s.sales, SERVICES.map((x) => x.sales));
  const commission = allocate(s.commission, SERVICES.map((x) => x.sales));
  return SERVICES.map((x, i) => ({ name: x.name, reservations: reservations[i], sales: sales[i], commission: commission[i] }));
}
