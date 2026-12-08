"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetRedemptionQuery } from "@/redux/api/rewardsApi";
import { toRedemption } from "./mappers";
import { RedemptionDetail } from "./redemption-detail";

const isNotFound = (error: unknown) => (error as { status?: unknown } | undefined)?.status === 404;

export function RedemptionContainer({ id }: { id: string }) {
  const { data, isLoading, isError, error, refetch } = useGetRedemptionQuery(id);
  const redemption = useMemo(() => (data ? toRedemption(data.data) : null), [data]);

  if (isLoading) return <PageSkeleton />;
  if (isError && isNotFound(error))
    return <RouteNotFound homeHref="/admin/rewards/redemptions" homeLabel="Back to redemptions" />;
  if (isError || !redemption) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <PageMeta
        title={redemption.reward}
        subtitle={`${redemption.agent} · claimed ${redemption.claimed.toLowerCase()} · ${redemption.publicId}`}
      />
      <RedemptionDetail redemption={redemption} />
    </>
  );
}
