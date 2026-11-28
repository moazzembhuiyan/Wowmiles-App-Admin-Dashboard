import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { ServiceForm } from "@/features/vendor/services/components/service-form";
import { getService } from "@/features/vendor/services/data/services";

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const service = getService(id);
  if (!service) notFound();
  return (
    <>
      <PageMeta title={`Edit ${service.name}`} subtitle="Changes to a live service go back to Beverly for review" />
      <ServiceForm service={service} />
    </>
  );
}
