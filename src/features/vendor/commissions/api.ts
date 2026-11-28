import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import type { Statement } from "./data/statements";

type ApiStatement = {
  /** "2026-10" */
  month: string;
  approvedClaims: number;
  /** Major units. */
  bookingAmountEur: number;
  milesIssued: number;
  milesReversed: number;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const short = (month: number) => MONTHS[month].slice(0, 3);
/** Programme default of 10 miles per euro; the contribution is the euro value of the miles issued. */
const MILES_PER_EUR = 10;

function toStatement(s: ApiStatement): Statement {
  const [year, mm] = s.month.split("-").map(Number);
  const month = mm - 1;
  const now = new Date();
  const running = now.getUTCFullYear() === year && now.getUTCMonth() === month;
  const lastDay = running ? now.getUTCDate() : new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const nextMonth = (month + 1) % 12;
  const nextYear = month === 11 ? year + 1 : year;
  const reference = `CON-${year}-${String(mm).padStart(2, "0")}`;
  const reversed = Math.round(s.milesReversed / MILES_PER_EUR);
  return {
    id: reference.toLowerCase(),
    reference,
    period: `${MONTHS[month]} ${year}`,
    range: `1–${lastDay} ${short(month)} ${year}`,
    sales: Math.round(s.bookingAmountEur),
    commission: Math.round(s.milesIssued / MILES_PER_EUR),
    miles: s.milesIssued,
    reservations: s.approvedClaims,
    dueDate: `15 ${short(nextMonth)} ${nextYear}`,
    issued: running ? "On close" : `1 ${short(nextMonth)} ${nextYear}`,
    status: running ? "running" : "due",
    adjustments:
      reversed > 0 ? [{ label: "Reversed miles", sub: `${s.milesReversed} miles reversed on cancelled bookings`, amount: -reversed }] : [],
  };
}

/** Monthly statements, most recent first. */
export async function listStatements(): Promise<Statement[]> {
  const { data } = await api<ApiStatement[]>("/supplier/statements");
  return data.map(toStatement).sort((a, b) => b.reference.localeCompare(a.reference));
}

export async function getStatement(id: string): Promise<Statement> {
  const found = (await listStatements()).find((s) => s.id === id);
  if (!found) notFound();
  return found;
}
