import { Card, CardHeader, DetailRow } from "@/components/ui";
import { accountRows } from "@/features/provider/profile/data/profile";

export function AccountCard() {
  return (
    <Card>
      <CardHeader title="Your account" />
      <div className="pb-1.5">
        {accountRows.map((row) => (
          <DetailRow key={row.label} inset label={row.label} sub={row.sub} value={row.value} />
        ))}
      </div>
    </Card>
  );
}
