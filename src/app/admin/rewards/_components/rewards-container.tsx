"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { LinkButton, PageBody } from "@/components/ui";
import { Can } from "@/hooks/can";
import { useGetRewardsQuery } from "@/redux/api/rewardsApi";
import { toRewards } from "./mappers";
import { RewardList } from "./reward-list";

export function RewardsContainer() {
  const { data, isLoading, isError, error, refetch } = useGetRewardsQuery();
  const rewards = useMemo(() => (data ? toRewards(data.data) : []), [data]);

  return (
    <>
      <PageMeta
        title="Rewards"
        subtitle="What agents can redeem, and what it costs"
        actions={
          <Can permission="rewards.write">
            <LinkButton href="/admin/rewards/new">
              <Plus size={17} />
              Add reward
            </LinkButton>
          </Can>
        }
      />
      {isLoading ? (
        <PageSkeleton />
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <PageBody>
          <RewardList rewards={rewards} />
        </PageBody>
      )}
    </>
  );
}
