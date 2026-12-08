import type { Metadata } from "next";
import { ServiceDetailContainer } from "../_components/ServiceContainers";

export const metadata: Metadata = { title: "Service" };

export default async function ServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ServiceDetailContainer id={id} />;
}
