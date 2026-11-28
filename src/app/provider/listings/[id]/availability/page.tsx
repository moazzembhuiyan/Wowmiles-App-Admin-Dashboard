import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { findListing, getAvailability } from "@/features/provider/listings/api";
import { AvailabilityEditor } from "@/features/provider/listings/components/availability-editor";

export const metadata: Metadata = { title: "Availability" };

export default async function ProviderAvailabilityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [listing, availability] = await Promise.all([findListing(id), getAvailability()]);
  if (!listing) notFound();

  return (
    <>
      <PageMeta title="Availability" subtitle={`${listing.title} · applies to all your listings`} />
      <AvailabilityEditor initial={availability} />
    </>
  );
}
