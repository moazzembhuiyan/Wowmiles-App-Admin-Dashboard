import type { Metadata } from "next";
import { listListings } from "@/features/provider/listings/api";
import { ListingsList } from "@/features/provider/listings/components/listings-list";

export const metadata: Metadata = { title: "Listings" };

export default async function ProviderListingsPage() {
  return <ListingsList rows={await listListings()} />;
}
