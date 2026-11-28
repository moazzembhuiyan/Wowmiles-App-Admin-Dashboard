import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { InvoicesView } from "@/features/admin/finance/components/invoices-view";

export default function FinancePage() {
  return (
    <>
      <PageMeta title="Finance" subtitle="Rates, subscriptions and what suppliers owe" />
      <PageBody>
        <InvoicesView />
      </PageBody>
    </>
  );
}
