import type { Metadata } from "next";
import DestinationsContainer from "../_components/DestinationsContainer";

export const metadata: Metadata = { title: "Destinations" };

export default function VendorDestinationsPage() {
  return <DestinationsContainer />;
}
