import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { listRewards } from "@/features/admin/rewards/api";
import { RewardList } from "@/features/admin/rewards/components/reward-list";

export const metadata: Metadata = { title: "Rewards" };

export default async function RewardsPage() {
  const rewards = await listRewards();
  return (
    <>
      <PageMeta
        title="Rewards"
        subtitle="What agents can redeem, and what it costs"
        actions={
          <Can permission="rewards.write">
            <LinkButton href="/rewards/new">
            <Plus size={17} />
            Add reward
          </LinkButton>
          </Can>
        }
      />
      <PageBody>
        <RewardList rewards={rewards} />
      </PageBody>
    </>
  );
}
