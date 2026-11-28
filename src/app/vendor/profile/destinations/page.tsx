import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { getPartner, toDestination } from "@/features/vendor/profile/api";
import { DestinationsList } from "@/features/vendor/profile/components/destinations-list";

export const metadata: Metadata = { title: "Destinations" };

export default async function VendorDestinationsPage() {
  const { destinations = [] } = await getPartner();
  return (
    <>
      <PageMeta title="Destinations" subtitle="Where agents can book you" />
      <DestinationsList destinations={destinations.map(toDestination)} />
    </>
  );
}
