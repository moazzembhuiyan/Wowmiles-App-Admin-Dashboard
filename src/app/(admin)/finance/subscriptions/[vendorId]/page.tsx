import { PageMeta } from "@/components/layout/page-meta";
import { VendorSubscriptionView } from "@/features/admin/finance/components/vendor-subscription";
import { getVendorSubscription } from "@/features/admin/finance/data/finance";

export default async function VendorSubscriptionPage({ params }: { params: Promise<{ vendorId: string }> }) {
  const { vendorId } = await params;
  const sub = getVendorSubscription(vendorId);
  return (
    <>
      <PageMeta title={sub.name} subtitle="Subscription and invoices" />
      <VendorSubscriptionView sub={sub} />
    </>
  );
}
