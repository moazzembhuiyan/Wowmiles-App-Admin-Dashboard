"use client";

import { useMemo } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetConsultantQuery, useGetConsultantSuspendImpactQuery } from "@/redux/api/agenciesApi";
import { consultantDetail, isNotFound } from "@/app/admin/agencies/_components/mappers";
import { ConsultantDetail } from "./consultant-detail";

export default function ConsultantDetailContainer({ id }: { id: string }) {
  const agent = useGetConsultantQuery(id);
  const impact = useGetConsultantSuspendImpactQuery(id);
  const consultant = useMemo(
    () => (agent.data && impact.data ? consultantDetail(agent.data.data, impact.data.data.pendingBookings) : null),
    [agent.data, impact.data],
  );

  if (agent.isLoading || impact.isLoading) return <PageSkeleton />;
  const error = agent.error ?? impact.error;
  if (error && isNotFound(error)) return <RouteNotFound homeHref="/admin/agencies/consultants" homeLabel="All consultants" />;
  if (error || !consultant)
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          void agent.refetch();
          void impact.refetch();
        }}
      />
    );
  return <ConsultantDetail key={consultant.id} consultant={consultant} />;
}
