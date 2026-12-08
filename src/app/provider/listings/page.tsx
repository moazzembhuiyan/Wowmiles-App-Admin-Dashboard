import type { Metadata } from "next";
import ListingsContainer from "./_components/ListingsContainer";

export const metadata: Metadata = { title: "Listings" };

export default function ProviderListingsPage() {
  return <ListingsContainer />;
}
