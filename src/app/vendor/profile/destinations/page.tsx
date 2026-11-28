import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { DestinationsList } from "@/features/vendor/profile/components/destinations-list";

export const metadata: Metadata = { title: "Destinations" };

export default function VendorDestinationsPage() {
  return (
    <>
      <PageMeta title="Destinations" subtitle="Where agents can book you" />
      <DestinationsList />
    </>
  );
}
