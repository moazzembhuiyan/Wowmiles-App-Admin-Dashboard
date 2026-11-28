import { Card, CardHeader, DetailRow } from "@/components/ui";
import type { VendorSubscription } from "@/features/admin/finance/data/finance";

export function UpgradeRequestCard({ upgrade }: { upgrade: VendorSubscription["upgrade"] }) {
  return (
    <Card>
      <CardHeader title="Upgrade request" subtitle={`Submitted by the supplier on ${upgrade.submitted}`} />
      <div className="border-t border-hairline">
        <DetailRow inset label="Requested plan" sub={`From ${upgrade.from}`} value={upgrade.plan} />
        <DetailRow inset label="New annual fee" sub={upgrade.extra} value={upgrade.fee} />
        <DetailRow inset label="Requested by" value={upgrade.by} valueClassName="break-all" />
      </div>
    </Card>
  );
}
