"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { useGetMyPartnerQuery } from "@/redux/api/vendor/partnerApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { DestinationsList } from "./destinations-list";
import { toDestination } from "./mappers";

export default function DestinationsContainer() {
  const { data, isLoading, isError, error, refetch } = useGetMyPartnerQuery();
  if (isLoading) return <PageSkeleton />;
  if (isError || !data) return <LoadFailed error={error} onRetry={refetch} />;
  return (
    <>
      <PageMeta title="Destinations" subtitle="Where agents can book you" />
      <DestinationsList destinations={(data.data.destinations ?? []).map(toDestination)} />
    </>
  );
}
