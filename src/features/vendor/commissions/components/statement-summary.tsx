import { StatCard } from "@/components/ui";
import { formatEuro, formatNumber } from "../data/numbers";
import { agenciesIssued, COMMISSION_RATE, type Statement } from "../data/statements";

export function StatementSummary({ statement: s, paid }: { statement: Statement; paid: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Tracked sales" value={formatEuro(s.sales)} sub={`${formatNumber(s.reservations)} confirmed reservations`} />
      <StatCard label="Your commission" value={formatEuro(s.commission)} sub={`At ${COMMISSION_RATE * 100}% of tracked sales`} />
      <StatCard label="Miles funded" value={formatNumber(s.miles)} sub={`Issued to ${agenciesIssued(s)} agencies`} />
      <StatCard
        label="Amount due"
        value={formatEuro(paid ? 0 : s.commission)}
        sub={paid ? "Settled in full" : `By ${s.dueDate}`}
        tone={!paid && s.status === "due" ? "warning" : "default"}
      />
    </div>
  );
}
