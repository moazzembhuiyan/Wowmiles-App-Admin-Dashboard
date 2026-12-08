"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetCampaignQuery } from "@/redux/api/campaignsApi";
import { toSupplierCampaign } from "./mappers";
import { SupplierCampaignView } from "./supplier-campaign";

const isNotFound = (error: unknown) => (error as { status?: unknown } | undefined)?.status === 404;

export function SupplierCampaignContainer({ id }: { id: string }) {
  const { data, isLoading, isError, error, refetch } = useGetCampaignQuery(id);
  const campaign = useMemo(() => (data ? toSupplierCampaign(data.data) : null), [data]);

  if (isLoading) return <PageSkeleton />;
  if (isError && isNotFound(error)) return <RouteNotFound homeHref="/admin/campaigns" homeLabel="Back to campaigns" />;
  if (isError || !campaign) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <PageMeta title={campaign.title} subtitle={campaign.published} />
      <SupplierCampaignView campaign={campaign} />
    </>
  );
}
