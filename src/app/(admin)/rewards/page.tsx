import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { RewardList } from "@/features/admin/rewards/components/reward-list";

export const metadata: Metadata = { title: "Rewards" };

export default function RewardsPage() {
  return (
    <>
      <PageMeta
        title="Rewards"
        subtitle="What agents can redeem, and what it costs"
        actions={
          <LinkButton href="/rewards/new">
            <Plus size={17} />
            Add reward
          </LinkButton>
        }
      />
      <PageBody>
        <RewardList />
      </PageBody>
    </>
  );
}
