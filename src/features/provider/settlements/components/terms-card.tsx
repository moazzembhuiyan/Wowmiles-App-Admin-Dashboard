import { Card, CardHeader, DetailRow } from "@/components/ui";
import type { TermGroup } from "@/features/provider/settlements/data/agreement";

/** One read-only card of agreement terms. */
export function TermsCard({ group }: { group: TermGroup }) {
  return (
    <Card>
      <CardHeader title={group.title} subtitle={group.subtitle} />
      <div className="pb-1.5">
        {group.rows.map((row) => (
          <DetailRow key={row.label} inset label={row.label} sub={row.sub} value={row.value} />
        ))}
      </div>
    </Card>
  );
}
