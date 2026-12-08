"use client";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import { useGetSupplierClaimQuery, useGetSupplierClaimsQuery } from "@/redux/api/vendor/reservationsApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { toReservation } from "./mappers";
import { ReservationDetail } from "./reservation-detail";

/** The URL carries the public id: find the claim by searching for it, then load its detail. */
export function ReservationDetailContainer({ id }: { id: string }) {
  const search = useGetSupplierClaimsQuery({ tab: "all", searchTerm: id, limit: 20 });
  const hit = search.data?.data.find((c) => c.publicId === id || c.id === id);
  const detail = useGetSupplierClaimQuery(hit?.id ?? "", { skip: !hit });

  if (search.isLoading || (hit && detail.isLoading)) return <PageSkeleton />;
  if (search.isError) return <LoadFailed error={search.error} onRetry={search.refetch} />;
  if (!hit) return <RouteNotFound homeHref="/vendor/reservations" homeLabel="All reservations" />;
  if (detail.isError || !detail.data) return <LoadFailed error={detail.error} onRetry={detail.refetch} />;

  const reservation = toReservation(detail.data.data);
  return <ReservationDetail key={`${reservation.claimId}-${reservation.status}`} reservation={reservation} />;
}
