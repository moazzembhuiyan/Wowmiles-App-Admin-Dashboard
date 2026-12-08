"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetCampaignQuery } from "@/redux/api/campaignsApi";
import { CampaignDetail } from "./campaign-detail";
import { toCampaign } from "./mappers";

const isNotFound = (error: unknown) => (error as { status?: unknown } | undefined)?.status === 404;

export function CampaignContainer({ id }: { id: string }) {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useGetCampaignQuery(id);
  const campaign = useMemo(() => (data ? toCampaign(data.data) : null), [data]);
  const blocked = campaign?.status === "Blocked";

  // Blocked campaigns are supplier-published and reviewed on their own page.
  useEffect(() => {
    if (blocked) router.replace(`/admin/campaigns/supplier/${id}`);
  }, [blocked, id, router]);

  if (isLoading || blocked) return <PageSkeleton />;
  if (isError && isNotFound(error)) return <RouteNotFound homeHref="/admin/campaigns" homeLabel="Back to campaigns" />;
  if (isError || !campaign) return <ErrorState error={error} onRetry={refetch} />;

  const period = campaign.periodLong.replace(/ 20\d\d/g, "");
  return (
    <>
      <PageMeta title={campaign.name} subtitle={`${campaign.status} · ${period} · funded by ${campaign.publisher}`} />
      <CampaignDetail campaign={campaign} />
    </>
  );
}
