"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import { useGetSupplierNetworkAgencyQuery } from "@/redux/api/vendor/networkApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { AgencyDetail } from "./agency-detail";
import { toAgencyFull } from "./mappers";
import { agencyTier } from "./types";

export function AgencyContainer({ agencyKey }: { agencyKey: string }) {
  const { data, isLoading, isError, error, refetch } = useGetSupplierNetworkAgencyQuery(agencyKey);

  if (isLoading) return <PageSkeleton />;
  if (isError && (error as { status?: unknown } | undefined)?.status === 404)
    return <RouteNotFound homeHref="/vendor/network" homeLabel="Back to network" />;
  if (isError || !data) return <LoadFailed error={error} onRetry={refetch} />;

  const agency = toAgencyFull(data.data);
  return (
    <>
      <PageMeta title={agency.name} subtitle={`${agency.country} · ${agencyTier(agency)}`} />
      <AgencyDetail agency={agency} />
    </>
  );
}
