import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { RedemptionList } from "@/features/admin/rewards/components/redemption-list";

export const metadata: Metadata = { title: "Redemptions" };

export default function RedemptionsPage() {
  return (
    <>
      <PageMeta
        title="Rewards"
        subtitle="What agents have claimed, and whether it has been delivered"
      />
      <PageBody>
        <RedemptionList />
      </PageBody>
    </>
  );
}
