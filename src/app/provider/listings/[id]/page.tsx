import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { ListingDetail } from "@/features/provider/listings/components/listing-detail";
import { findListing } from "@/features/provider/listings/data/listings";

export const metadata: Metadata = { title: "Listing" };

export default async function ProviderListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = findListing(id);
  if (!listing) notFound();

  const since = listing.liveSince ? ` · live since ${listing.liveSince}` : ` · ${listing.status.toLowerCase()}`;
  return (
    <>
      <PageMeta title={listing.title} subtitle={`${listing.category} · ${listing.place}${since}`} />
      <ListingDetail listing={listing} />
    </>
  );
}
