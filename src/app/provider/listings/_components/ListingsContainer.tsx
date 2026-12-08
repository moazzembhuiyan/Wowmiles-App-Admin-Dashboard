"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { ListingsList } from "./listings-list";
import { useListings } from "./useListings";

export default function ListingsContainer() {
  const { listings, isError, error, refetch } = useListings();
  if (listings) return <ListingsList rows={listings} />;
  return (
    <>
      <PageMeta title="Listings" subtitle="What agents can redeem their miles on with you" />
      {isError ? (
        <PageBody>
          <ErrorState error={error} onRetry={refetch} />
        </PageBody>
      ) : (
        <PageSkeleton />
      )}
    </>
  );
}
