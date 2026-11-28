import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/features/vendor/services/components/service-detail";
import { getService } from "@/features/vendor/services/data/services";

export const metadata: Metadata = { title: "Service" };

export default async function ServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const service = getService(id);
  if (!service) notFound();
  return <ServiceDetail service={service} />;
}
