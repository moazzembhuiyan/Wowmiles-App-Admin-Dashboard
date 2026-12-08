"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useGetCampaignVendorOptionsQuery } from "@/redux/api/campaignsApi";
import { CampaignForm } from "./campaign-form";

export function NewCampaignContainer() {
  const { data, isLoading, isError, error, refetch } = useGetCampaignVendorOptionsQuery();
  return (
    <>
      <PageMeta title="New campaign" subtitle="What it applies to and who funds it" />
      {isLoading ? (
        <PageSkeleton />
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <CampaignForm vendors={data} />
      )}
    </>
  );
}
