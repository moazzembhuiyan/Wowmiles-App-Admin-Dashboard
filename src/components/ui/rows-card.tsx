import type { ReactNode } from "react";
import { Card, CardHeader } from "./card";
import { DetailRow } from "./detail-row";

export type RowsCardRow = { label: string; sub?: string; value?: ReactNode };

/** Titled card listing label / value rows, with an empty state when there are none. */
export function RowsCard({
  title,
  subtitle,
  rows,
  empty = "Nothing to show yet",
}: {
  title: string;
  subtitle?: string;
  rows: RowsCardRow[];
  empty?: string;
}) {
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <div className="border-t border-hairline">
        {rows.length === 0 ? (
          <p className="px-5 py-8 text-center text-[14px] text-ink-tertiary">{empty}</p>
        ) : (
          rows.map((row) => <DetailRow key={row.label} inset label={row.label} sub={row.sub} value={row.value ?? null} />)
        )}
      </div>
    </Card>
  );
}
