"use client";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetAppealQuery } from "@/redux/api/bookingsApi";
import { AppealReview } from "./appeal-review";
import { isNotFound, toAppeal } from "./mappers";

export default function AppealReviewContainer({ id }: { id: string }) {
  const { data, error, refetch } = useGetAppealQuery(id);
  if (isNotFound(error)) return <RouteNotFound homeHref="/admin/bookings/appeals" homeLabel="All appeals" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data) return <PageSkeleton />;
  return <AppealReview appeal={toAppeal(data.data)} />;
}
