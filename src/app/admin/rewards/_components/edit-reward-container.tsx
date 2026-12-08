"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetRewardQuery } from "@/redux/api/rewardsApi";
import { toRewardFormValues } from "./mappers";
import { RewardForm } from "./reward-form";

const isNotFound = (error: unknown) => (error as { status?: unknown } | undefined)?.status === 404;

export function EditRewardContainer({ id }: { id: string }) {
  const { data, isLoading, isError, error, refetch } = useGetRewardQuery(id);
  const reward = useMemo(() => (data ? toRewardFormValues(data.data) : null), [data]);

  if (isLoading) return <PageSkeleton />;
  if (isError && isNotFound(error)) return <RouteNotFound homeHref="/admin/rewards" homeLabel="Back to rewards" />;
  if (isError || !reward) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <PageMeta title="Edit reward" subtitle={reward.name} />
      <RewardForm initial={reward} />
    </>
  );
}
