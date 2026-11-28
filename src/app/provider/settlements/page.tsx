import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { getSettlements } from "@/features/provider/settlements/api";
import { SettlementsView } from "@/features/provider/settlements/components/settlements-view";

export const metadata: Metadata = { title: "Settlements" };

export default async function SettlementsPage() {
  const { runs, stats } = await getSettlements();
  return (
    <>
      <PageMeta title="Settlements" subtitle="What Beverly owes you for fulfilled experiences" />
      <PageBody>
        <SettlementsView runs={runs} stats={stats} />
      </PageBody>
    </>
  );
}
