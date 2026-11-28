import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { ServiceForm } from "@/features/vendor/services/components/service-form";

export const metadata: Metadata = { title: "Add service" };

export default function NewServicePage() {
  return (
    <>
      <PageMeta title="Add service" subtitle="Beverly reviews new services before agents can book them" />
      <ServiceForm />
    </>
  );
}
