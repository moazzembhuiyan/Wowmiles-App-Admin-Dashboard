import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { getVendorSubscription } from "../../_data/finance";
import { SampleDataNote } from "../../_components/SampleDataNote";
import { VendorSubscriptionView } from "../../_components/vendor-subscription";

export const metadata: Metadata = { title: "Supplier subscription" };

/** Sample data only: there is no subscriptions endpoint yet. */
export default async function VendorSubscriptionPage({ params }: { params: Promise<{ vendorId: string }> }) {
  const { vendorId } = await params;
  const sub = getVendorSubscription(vendorId);
  return (
    <>
      <PageMeta title={sub.name} subtitle="Subscription and invoices" />
      <SampleDataNote />
      <VendorSubscriptionView sub={sub} />
    </>
  );
}
