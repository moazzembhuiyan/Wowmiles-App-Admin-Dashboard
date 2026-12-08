"use client";

import { useMemo } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetAgencyQuery } from "@/redux/api/agenciesApi";
import { isNotFound, toAgency } from "@/app/admin/agencies/_components/mappers";
import { AgencyReview } from "./agency-review";

export default function AgencyReviewContainer({ id }: { id: string }) {
  const { data, isLoading, isError, error, refetch } = useGetAgencyQuery(id);
  const agency = useMemo(() => (data ? toAgency({ ...data.data, id }) : null), [data, id]);

  if (isLoading) return <PageSkeleton />;
  if (isError && isNotFound(error)) return <RouteNotFound homeHref="/admin/agencies" homeLabel="All agencies" />;
  if (isError || !agency) return <ErrorState error={error} onRetry={refetch} />;
  return <AgencyReview key={agency.id} agency={agency} />;
}
