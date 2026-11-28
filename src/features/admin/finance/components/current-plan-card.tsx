import { Card, CardHeader, DetailRow, Pill } from "@/components/ui";
import type { VendorSubscription } from "@/features/admin/finance/data/finance";

/** Plan terms for a supplier; shows the requested plan once the upgrade is approved. */
export function CurrentPlanCard({ sub, approved }: { sub: VendorSubscription; approved: boolean }) {
  const { upgrade } = sub;
  return (
    <Card>
      <CardHeader title="Current plan" />
      <div className="border-t border-hairline">
        <DetailRow inset label="Plan" value={approved ? upgrade.plan : sub.plan} />
        <DetailRow inset label="Annual fee" value={approved ? upgrade.fee : sub.fee} />
        <DetailRow inset label="Started" value={sub.started} />
        <DetailRow inset label="Renews" sub={sub.renewsNote} value={sub.renews} />
        <DetailRow inset label="Status" value={<Pill tone="success" dot={false}>{sub.status}</Pill>} />
        <DetailRow inset label="Launch offer" value={sub.launchOffer} />
        <DetailRow inset label="In kind instead" value={sub.inKind} />
        <DetailRow inset label="Renews at" value={approved ? upgrade.fee : sub.renewsAt} />
      </div>
    </Card>
  );
}
