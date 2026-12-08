"use client";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetBookingClaimQuery } from "@/redux/api/bookingsApi";
import { BookingDetail } from "./booking-detail";
import { isNotFound, toBooking } from "./mappers";

export default function BookingDetailContainer({ id }: { id: string }) {
  const { data, error, refetch } = useGetBookingClaimQuery(id);
  if (isNotFound(error)) return <RouteNotFound homeHref="/admin/bookings" homeLabel="All reservations" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data) return <PageSkeleton />;
  return <BookingDetail booking={toBooking(data.data)} />;
}
