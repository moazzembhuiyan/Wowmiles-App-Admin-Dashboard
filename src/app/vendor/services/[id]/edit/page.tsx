import type { Metadata } from "next";
import { ServiceEditContainer } from "../../_components/ServiceContainers";

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ServiceEditContainer id={id} />;
}
