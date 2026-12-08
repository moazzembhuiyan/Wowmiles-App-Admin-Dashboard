import type { Metadata } from "next";
import AvailabilityContainer from "../../_components/AvailabilityContainer";

export const metadata: Metadata = { title: "Availability" };

export default async function ProviderAvailabilityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AvailabilityContainer id={id} />;
}
