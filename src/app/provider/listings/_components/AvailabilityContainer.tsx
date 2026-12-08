"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { useGetProviderAvailabilityQuery } from "@/redux/api/provider/listingsApi";
import { AvailabilityEditor } from "./availability-editor";
import { toAvailability } from "./mappers";
import { useListings } from "./useListings";

export default function AvailabilityContainer({ id }: { id: string }) {
  const rewards = useListings();
  const availability = useGetProviderAvailabilityQuery();
  const initial = useMemo(() => (availability.data ? toAvailability(availability.data.data) : null), [availability.data]);

  const failed = rewards.isError ? rewards : availability.isError ? availability : null;
  if (failed || !rewards.listings || !initial)
    return (
      <>
        <PageMeta title="Availability" />
        {failed ? (
          <PageBody>
            <ErrorState
              error={failed.error}
              onRetry={() => {
                rewards.refetch();
                availability.refetch();
              }}
            />
          </PageBody>
        ) : (
          <PageSkeleton />
        )}
      </>
    );

  const listing = rewards.listings.find((l) => l.id === id);
  if (!listing) return <RouteNotFound homeHref="/provider" />;

  return (
    <>
      <PageMeta title="Availability" subtitle={`${listing.title} · applies to all your listings`} />
      <AvailabilityEditor initial={initial} />
    </>
  );
}
