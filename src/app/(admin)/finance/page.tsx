import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { getFinanceSummary } from "@/features/admin/finance/api";
import { PageBody } from "@/components/ui";
import { InvoicesView } from "@/features/admin/finance/components/invoices-view";

export const metadata: Metadata = { title: "Finance" };

export default async function FinancePage() {
  const summary = await getFinanceSummary();
  return (
    <>
      <PageMeta title="Finance" subtitle="Rates, subscriptions and what suppliers owe" />
      <PageBody>
        <InvoicesView {...summary} />
      </PageBody>
    </>
  );
}
