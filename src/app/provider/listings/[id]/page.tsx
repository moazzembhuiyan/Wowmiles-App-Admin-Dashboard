import type { Metadata } from "next";
import ListingDetailContainer from "../_components/ListingDetailContainer";

export const metadata: Metadata = { title: "Listing" };

export default async function ProviderListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ListingDetailContainer id={id} />;
}
