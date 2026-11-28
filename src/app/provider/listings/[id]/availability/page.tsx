import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { AvailabilityEditor } from "@/features/provider/listings/components/availability-editor";
import { monthSummary } from "@/features/provider/listings/data/availability";
import { findListing } from "@/features/provider/listings/data/listings";

export const metadata: Metadata = { title: "Availability" };

export default async function ProviderAvailabilityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = findListing(id);
  if (!listing) notFound();

  return (
    <>
      <PageMeta title="Availability" subtitle={`${listing.title} · ${monthSummary.label}`} />
      <AvailabilityEditor />
    </>
  );
}
