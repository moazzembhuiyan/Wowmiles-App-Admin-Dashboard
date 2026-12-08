"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { useGetProviderRedemptionQuery } from "@/redux/api/provider/requestsApi";
import { hasStatus } from "@/app/provider/_components/action";
import { statusOf, toRequest } from "./mappers";
import { RequestDetail } from "./request-detail";

export default function RequestDetailContainer({ id }: { id: string }) {
  const { data, error, isError, isLoading, refetch } = useGetProviderRedemptionQuery(id);

  if (isLoading)
    return (
      <>
        <PageMeta title="Request" />
        <PageSkeleton />
      </>
    );
  if (isError && !hasStatus(error, 404, 400))
    return (
      <>
        <PageMeta title="Request" />
        <PageBody>
          <ErrorState error={error} onRetry={refetch} />
        </PageBody>
      </>
    );

  const status = data ? statusOf(data.data, false) : null;
  if (!data || !status) return <RouteNotFound homeHref="/provider" />;
  return <RequestDetail request={toRequest(data.data, status)} />;
}
