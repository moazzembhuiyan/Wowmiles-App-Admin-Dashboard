import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { listCommissions } from "@/features/admin/finance/api";
import { CommissionsView } from "@/features/admin/finance/components/commissions-view";

export const metadata: Metadata = { title: "Commissions" };

export default async function CommissionsPage() {
  const commissions = await listCommissions();
  return (
    <>
      <PageMeta title="Finance" subtitle="Rates, subscriptions and what suppliers owe" />
      <PageBody>
        <CommissionsView commissions={commissions} />
      </PageBody>
    </>
  );
}
