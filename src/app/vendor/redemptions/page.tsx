import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { RedemptionList } from "@/features/vendor/redemptions/components/redemption-list";

export const metadata: Metadata = { title: "Redemptions" };

export default function RedemptionsPage() {
  return (
    <>
      <PageMeta title="Redemptions" subtitle="Rewards agents bought with miles you funded" />
      <PageBody>
        <RedemptionList />
      </PageBody>
    </>
  );
}
