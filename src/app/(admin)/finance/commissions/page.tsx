import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { CommissionsView } from "@/features/admin/finance/components/commissions-view";

export default function CommissionsPage() {
  return (
    <>
      <PageMeta title="Finance" subtitle="Rates, subscriptions and what suppliers owe" />
      <PageBody>
        <CommissionsView />
      </PageBody>
    </>
  );
}
