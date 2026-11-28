import { Card, CardHeader, DetailRow } from "@/components/ui";
import type { AccountRow } from "@/features/provider/profile/data/profile";

export function AccountCard({ rows }: { rows: AccountRow[] }) {
  return (
    <Card>
      <CardHeader title="Your account" />
      <div className="pb-1.5">
        {rows.map((row) => (
          <DetailRow key={row.label} inset label={row.label} sub={row.sub} value={row.value} />
        ))}
      </div>
    </Card>
  );
}
