import type { Metadata } from "next";
import { ListingsList } from "@/features/provider/listings/components/listings-list";

export const metadata: Metadata = { title: "Listings" };

export default function ProviderListingsPage() {
  return <ListingsList />;
}
