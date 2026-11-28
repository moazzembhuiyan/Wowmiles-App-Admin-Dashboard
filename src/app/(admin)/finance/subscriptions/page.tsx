import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { SubscriptionsView } from "@/features/admin/finance/components/subscriptions-view";

export default function SubscriptionsPage() {
  return (
    <>
      <PageMeta title="Finance" subtitle="A free plan waives the annual fee — it does not waive the booking contribution" />
      <PageBody>
        <SubscriptionsView />
      </PageBody>
    </>
  );
}
