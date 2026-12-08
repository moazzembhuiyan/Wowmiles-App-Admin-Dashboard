"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { ListingDetail } from "./listing-detail";
import { useListings } from "./useListings";

export default function ListingDetailContainer({ id }: { id: string }) {
  const { listings, isError, error, refetch } = useListings();

  if (!listings)
    return (
      <>
        <PageMeta title="Listing" />
        {isError ? (
          <PageBody>
            <ErrorState error={error} onRetry={refetch} />
          </PageBody>
        ) : (
          <PageSkeleton />
        )}
      </>
    );

  const listing = listings.find((l) => l.id === id);
  if (!listing) return <RouteNotFound homeHref="/provider" />;

  return (
    <>
      <PageMeta title={listing.title} subtitle={`${listing.category} · ${listing.place} · ${listing.status.toLowerCase()}`} />
      <ListingDetail listing={listing} />
    </>
  );
}
