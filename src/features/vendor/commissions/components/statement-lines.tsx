import { RowsCard } from "@/components/ui";
import { formatEuro } from "../data/numbers";
import { serviceLines, type Statement } from "../data/statements";

export function StatementLines({ statement: s }: { statement: Statement }) {
  return (
    <>
      <RowsCard
        title="By service"
        subtitle={`${s.reservations} reservations in ${s.period.split(" ")[0]}`}
        rows={serviceLines(s).map((line) => ({
          label: line.name,
          sub: `${line.reservations} reservations · ${formatEuro(line.sales)}`,
          value: formatEuro(line.commission),
        }))}
      />
      <RowsCard
        title="Adjustments"
        subtitle="Reversals are added as new lines, never deleted"
        empty="No adjustments on this statement"
        rows={s.adjustments.map((a) => ({ label: a.label, sub: a.sub, value: formatEuro(a.amount) }))}
      />
    </>
  );
}
