import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { findListing } from "@/features/provider/listings/api";
import { ListingDetail } from "@/features/provider/listings/components/listing-detail";

export const metadata: Metadata = { title: "Listing" };

export default async function ProviderListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await findListing(id);
  if (!listing) notFound();

  return (
    <>
      <PageMeta title={listing.title} subtitle={`${listing.category} · ${listing.place} · ${listing.status.toLowerCase()}`} />
      <ListingDetail listing={listing} />
    </>
  );
}
