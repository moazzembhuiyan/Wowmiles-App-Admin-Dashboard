import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { SettlementsView } from "@/features/provider/settlements/components/settlements-view";

export const metadata: Metadata = { title: "Settlements" };

export default function SettlementsPage() {
  return (
    <>
      <PageMeta title="Settlements" subtitle="What Beverly owes you for fulfilled experiences" />
      <PageBody>
        <SettlementsView />
      </PageBody>
    </>
  );
}
